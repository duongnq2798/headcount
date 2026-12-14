import { and, eq, inArray, lt, ne } from "drizzle-orm";
import { paymentIntents, polls, type PaymentIntent } from "../db/schema";
import type { PiPaymentDTO } from "../pi/types";
import type { Ctx } from "./context";
import { badRequest, conflict, forbidden, notFound } from "./errors";
import { applyBoost, publishPoll } from "./polls";
import { track } from "./analytics";

/**
 * Pi User-to-App payment lifecycle, server side.
 *
 *   client Pi.createPayment(...)            metadata = { intentId }
 *   -> onReadyForServerApproval(paymentId)  -> approvePayment()
 *   -> user signs the transaction in the Pi wallet
 *   -> onReadyForServerCompletion(id, txid) -> completePayment()
 *
 * Rules this file enforces:
 *  - Never trust the client. Every decision is made on the PaymentDTO fetched
 *    from the Pi Platform API with our Server API Key, checked against our own
 *    payment_intents row (owner, purpose, exact amount, network, direction).
 *  - Nothing is delivered until Pi confirms /complete succeeded.
 *  - Every step is idempotent: the SDK retries callbacks, users reload, and
 *    incomplete payments are replayed on next sign-in.
 */

const AMOUNT_EPSILON = 1e-7;

function metadataIntentId(p: PiPaymentDTO): string {
  const id = (p.metadata as { intentId?: unknown } | null)?.intentId;
  if (typeof id !== "string" || !/^[A-Za-z0-9]{8,32}$/.test(id)) throw badRequest("bad_metadata", "This payment wasn't created by Headcount.");
  return id;
}

async function loadIntent(ctx: Ctx, id: string): Promise<PaymentIntent> {
  const [intent] = await ctx.db.select().from(paymentIntents).where(eq(paymentIntents.id, id)).limit(1);
  if (!intent) throw notFound("Payment not recognised.");
  return intent;
}

/** Checks that the Pi payment is exactly the one our intent describes. */
function assertMatches(ctx: Ctx, p: PiPaymentDTO, intent: PaymentIntent) {
  if (p.direction !== "user_to_app") throw badRequest("bad_direction", "Unexpected payment direction.");
  if (p.network !== ctx.cfg.piNetwork) throw badRequest("bad_network", `Payments must be made on ${ctx.cfg.piNetwork}.`);
  if (p.user_uid !== intent.uid) throw forbidden("This payment belongs to a different Pi account.");
  if (Math.abs(Number(intent.amount) - p.amount) > AMOUNT_EPSILON) throw badRequest("bad_amount", "Payment amount doesn't match the price.");
}

export async function approvePayment(ctx: Ctx, sessionUid: string, paymentId: string) {
  const p = await ctx.pi.getPayment(paymentId);
  if (p.user_uid !== sessionUid) throw forbidden("This payment belongs to a different Pi account.");
  if (p.status.cancelled || p.status.user_cancelled) throw conflict("cancelled", "This payment was cancelled.");
  const intent = await loadIntent(ctx, metadataIntentId(p));
  assertMatches(ctx, p, intent);

  if (intent.status === "completed") {
    if (intent.piPaymentId === p.identifier) return { intentId: intent.id, status: "completed" as const };
    throw conflict("already_paid", "This has already been paid for.");
  }
  if (intent.status === "cancelled" || intent.status === "failed") throw conflict("intent_closed", "This payment request has expired. Please start again.");

  // Purpose must still make sense at approval time.
  const [poll] = await ctx.db.select().from(polls).where(eq(polls.id, intent.pollId)).limit(1);
  if (!poll) throw notFound("Poll not found.");
  if (intent.kind === "poll_fee" && poll.status !== "awaiting_payment") throw conflict("already_live", "This poll is already live.");
  if (intent.kind === "boost" && (poll.status !== "live" || !poll.closesAt || poll.closesAt <= ctx.now())) {
    throw conflict("closed", "This poll can't be featured any more.");
  }

  // If the intent is bound to an earlier Pi payment, only rebind when that one
  // can no longer settle (cancelled, or never got a transaction).
  if (intent.piPaymentId && intent.piPaymentId !== p.identifier) {
    const previous = await ctx.pi.getPayment(intent.piPaymentId).catch(() => null);
    if (previous && previous.transaction && !previous.status.cancelled && !previous.status.user_cancelled) {
      throw conflict("payment_in_flight", "An earlier payment for this is still being processed.");
    }
  }

  const bound = await ctx.db
    .update(paymentIntents)
    .set({ piPaymentId: p.identifier, status: "approved", approvedAt: ctx.now(), network: p.network })
    .where(and(eq(paymentIntents.id, intent.id), inArray(paymentIntents.status, ["open", "approved"])))
    .returning({ id: paymentIntents.id });
  if (bound.length === 0) throw conflict("intent_changed", "This payment request changed. Please try again.");

  if (!p.status.developer_approved) await ctx.pi.approvePayment(p.identifier);
  await track(ctx.db, "payment_approved", { uid: sessionUid, pollId: intent.pollId, props: { kind: intent.kind } });
  return { intentId: intent.id, status: "approved" as const };
}

/**
 * Completes a payment whose transaction is on chain. Called from the client's
 * onReadyForServerCompletion (with the session user and the txid the SDK gave
 * it) and from incomplete-payment recovery (no session; Pi's record is the
 * source of truth). Either way the txid we act on comes from Pi's API.
 */
export async function completePayment(ctx: Ctx, paymentId: string, opts: { sessionUid?: string; clientTxid?: string } = {}) {
  const p = await ctx.pi.getPayment(paymentId);
  if (opts.sessionUid && p.user_uid !== opts.sessionUid) throw forbidden("This payment belongs to a different Pi account.");
  if (!p.transaction) throw conflict("no_transaction", "The payment hasn't reached the blockchain yet.");
  if (opts.clientTxid && opts.clientTxid !== p.transaction.txid) throw badRequest("txid_mismatch", "Transaction id doesn't match Pi's record.");
  if (p.status.cancelled || p.status.user_cancelled) throw conflict("cancelled", "This payment was cancelled.");

  const intent = await loadIntent(ctx, metadataIntentId(p));
  assertMatches(ctx, p, intent);

  // Settle with Pi first. Pi's docs: don't deliver unless /complete succeeds.
  if (!p.status.developer_completed) {
    try {
      await ctx.pi.completePayment(p.identifier, p.transaction.txid);
    } catch (err) {
      // Two callers can race (the SDK callback and incomplete-payment
      // recovery). If Pi now shows it completed, carry on; otherwise surface
      // the error so the SDK retries.
      const again = await ctx.pi.getPayment(p.identifier);
      if (!again.status.developer_completed) throw err;
    }
  }

  if (intent.status === "completed" && intent.piPaymentId && intent.piPaymentId !== p.identifier) {
    // A second payment settled an intent that was already paid. We completed it
    // with Pi (so the user's wallet isn't left with a stuck payment) but deliver
    // nothing twice; it is logged for manual follow-up.
    console.error("[payments] duplicate payment for intent", intent.id, p.identifier);
    await track(ctx.db, "payment_completed", { uid: p.user_uid, pollId: intent.pollId, props: { kind: intent.kind, duplicate: true, paymentId: p.identifier } });
    return { intentId: intent.id, pollId: intent.pollId, kind: intent.kind, delivered: false, duplicate: true };
  }

  return settle(ctx, intent.id, p);
}

/** Marks the intent completed and delivers its effect, exactly once. */
async function settle(ctx: Ctx, intentId: string, p: PiPaymentDTO) {
  const now = ctx.now();
  const result = await ctx.db.transaction(async (tx) => {
    // The status guard makes this UPDATE the single point of delivery: a
    // concurrent or replayed call matches zero rows and delivers nothing.
    const updated = await tx
      .update(paymentIntents)
      .set({ status: "completed", piPaymentId: p.identifier, txid: p.transaction!.txid, network: p.network, completedAt: now })
      .where(and(eq(paymentIntents.id, intentId), ne(paymentIntents.status, "completed")))
      .returning();
    if (updated[0]) {
      const row = updated[0];
      if (row.kind === "poll_fee") await publishPoll(tx, row.pollId, now);
      else await applyBoost(tx, row.pollId, now, ctx.cfg.boostHours);
      return { intentId, pollId: row.pollId, kind: row.kind, delivered: true, duplicate: false };
    }
    const [row] = await tx.select().from(paymentIntents).where(eq(paymentIntents.id, intentId)).limit(1);
    return { intentId, pollId: row.pollId, kind: row.kind, delivered: false, duplicate: false };
  });
  if (result.delivered) {
    await track(ctx.db, result.kind === "boost" ? "boost_completed" : "poll_published", { uid: p.user_uid, pollId: result.pollId });
    await track(ctx.db, "payment_completed", { uid: p.user_uid, pollId: result.pollId, props: { kind: result.kind, amount: p.amount } });
  }
  return result;
}

export async function cancelPayment(ctx: Ctx, sessionUid: string, paymentId: string) {
  const p = await ctx.pi.getPayment(paymentId);
  if (p.user_uid !== sessionUid) throw forbidden("This payment belongs to a different Pi account.");
  if (!(p.status.cancelled || p.status.user_cancelled)) return { reset: false };
  const reset = await ctx.db
    .update(paymentIntents)
    .set({ status: "open", piPaymentId: null, approvedAt: null })
    .where(and(eq(paymentIntents.piPaymentId, paymentId), inArray(paymentIntents.status, ["open", "approved"])))
    .returning({ id: paymentIntents.id, pollId: paymentIntents.pollId });
  if (reset[0]) await track(ctx.db, "payment_cancelled", { uid: sessionUid, pollId: reset[0].pollId });
  return { reset: reset.length > 0 };
}

/**
 * Background repair for anything a crashed request or closed app left behind:
 * approved intents whose Pi payment has since completed, got a transaction, or
 * was cancelled. Run from the cron tick.
 */
export async function reconcilePayments(ctx: Ctx, olderThanMs = 60_000) {
  const cutoff = new Date(ctx.now().getTime() - olderThanMs);
  const stuck = await ctx.db
    .select()
    .from(paymentIntents)
    .where(and(eq(paymentIntents.status, "approved"), lt(paymentIntents.approvedAt, cutoff)))
    .limit(50);
  const out = { checked: stuck.length, completed: 0, reset: 0, errors: 0 };
  for (const intent of stuck) {
    if (!intent.piPaymentId) continue;
    try {
      const p = await ctx.pi.getPayment(intent.piPaymentId);
      if (p.status.cancelled || p.status.user_cancelled) {
        await ctx.db
          .update(paymentIntents)
          .set({ status: "open", piPaymentId: null, approvedAt: null })
          .where(and(eq(paymentIntents.id, intent.id), eq(paymentIntents.status, "approved")));
        out.reset++;
      } else if (p.transaction) {
        await completePayment(ctx, p.identifier);
        out.completed++;
      }
    } catch (err) {
      out.errors++;
      if ((err as Error)?.name !== "PiApiError") console.warn("[reconcile]", intent.id, err);
    }
  }
  return out;
}

