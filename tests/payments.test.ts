import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { makeCtx, sampleDraft } from "./helpers";
import { createPollDraft, getPollView, startBoost } from "@/lib/server/polls";
import { approvePayment, cancelPayment, completePayment, reconcilePayments } from "@/lib/server/payments";
import { HttpError } from "@/lib/server/errors";

let t: Awaited<ReturnType<typeof makeCtx>>;
beforeEach(async () => {
  t = await makeCtx();
});
afterEach(async () => {
  await t.close();
});

async function payFor(uid: string, intent: { amount: number; memo: string; metadata: Record<string, unknown> }) {
  return t.pi.createUserPayment({ uid, amount: intent.amount, memo: intent.memo, metadata: intent.metadata });
}

describe("poll posting fee", () => {
  it("keeps the poll hidden until the payment completes, then publishes it", async () => {
    const { pollId, intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    expect(intent?.amount).toBe(0.5);
    expect(await getPollView(t.ctx, pollId, "bob")).toBeNull();

    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    expect(t.pi.payments.get(p.identifier)!.status.developer_approved).toBe(true);
    expect(await getPollView(t.ctx, pollId, "bob")).toBeNull();

    const txid = t.pi.submitTransaction(p.identifier);
    const res = await completePayment(t.ctx, p.identifier, { sessionUid: "alice", clientTxid: txid });
    expect(res.delivered).toBe(true);
    expect(t.pi.payments.get(p.identifier)!.status.developer_completed).toBe(true);

    const view = await getPollView(t.ctx, pollId, "bob");
    expect(view?.isOpen).toBe(true);
    expect(new Date(view!.closesAt!).getTime() - t.ctx.now().getTime()).toBe(24 * 3600_000);
  });

  it("is idempotent: replaying completion delivers once", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    await approvePayment(t.ctx, "alice", p.identifier); // SDK retry
    const txid = t.pi.submitTransaction(p.identifier);
    const first = await completePayment(t.ctx, p.identifier, { sessionUid: "alice", clientTxid: txid });
    const second = await completePayment(t.ctx, p.identifier, { sessionUid: "alice", clientTxid: txid });
    const recovery = await completePayment(t.ctx, p.identifier); // incomplete-payment path
    expect([first.delivered, second.delivered, recovery.delivered]).toEqual([true, false, false]);
  });

  it("rejects a payment whose amount differs from the price", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", { ...intent!, amount: 0.01 });
    await expect(approvePayment(t.ctx, "alice", p.identifier)).rejects.toMatchObject({ code: "bad_amount" });
    expect(t.pi.payments.get(p.identifier)!.status.developer_approved).toBe(false);
  });

  it("rejects approving someone else's payment", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await expect(approvePayment(t.ctx, "bob", p.identifier)).rejects.toBeInstanceOf(HttpError);
  });

  it("rejects a payment made by a different account than the intent owner", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("bob", intent!); // bob replays alice's metadata
    await expect(approvePayment(t.ctx, "bob", p.identifier)).rejects.toMatchObject({ status: 403 });
  });

  it("rejects payments on the wrong network", async () => {
    t.pi.network = "Pi Network";
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await expect(approvePayment(t.ctx, "alice", p.identifier)).rejects.toMatchObject({ code: "bad_network" });
  });

  it("rejects a forged txid from the client", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    t.pi.submitTransaction(p.identifier);
    await expect(completePayment(t.ctx, p.identifier, { sessionUid: "alice", clientTxid: "forged" })).rejects.toMatchObject({ code: "txid_mismatch" });
  });

  it("refuses to complete before a transaction exists", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    await expect(completePayment(t.ctx, p.identifier, { sessionUid: "alice" })).rejects.toMatchObject({ code: "no_transaction" });
  });

  it("lets the user retry after cancelling", async () => {
    const { pollId, intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const first = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", first.identifier);
    await t.pi.cancelPayment(first.identifier);
    expect((await cancelPayment(t.ctx, "alice", first.identifier)).reset).toBe(true);

    const second = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", second.identifier);
    const txid = t.pi.submitTransaction(second.identifier);
    await completePayment(t.ctx, second.identifier, { sessionUid: "alice", clientTxid: txid });
    expect((await getPollView(t.ctx, pollId, "bob"))?.isOpen).toBe(true);
  });

  it("will not approve a second payment while the first has a transaction in flight", async () => {
    const { intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const first = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", first.identifier);
    t.pi.submitTransaction(first.identifier);
    const second = await payFor("alice", intent!);
    await expect(approvePayment(t.ctx, "alice", second.identifier)).rejects.toMatchObject({ code: "payment_in_flight" });
  });

  it("reconciles a payment whose completion callback never arrived", async () => {
    const { pollId, intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    t.pi.submitTransaction(p.identifier);
    // App closed here. Later the cron tick runs:
    t.advance(5 * 60_000);
    const out = await reconcilePayments(t.ctx);
    expect(out.completed).toBe(1);
    expect((await getPollView(t.ctx, pollId, "bob"))?.isOpen).toBe(true);
  });

  it("publishes immediately when the fee is configured to zero", async () => {
    const free = await makeCtx({ pollFeePi: 0 });
    const { pollId, intent } = await createPollDraft(free.ctx, "alice", sampleDraft);
    expect(intent).toBeNull();
    expect((await getPollView(free.ctx, pollId, "bob"))?.isOpen).toBe(true);
    await free.close();
  });
});

describe("boost", () => {
  it("features a live poll for 24 hours, stacking on repeat boosts", async () => {
    const { pollId, intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    await completePayment(t.ctx, p.identifier, { clientTxid: t.pi.submitTransaction(p.identifier) });

    for (let i = 0; i < 2; i++) {
      const b = await startBoost(t.ctx, "alice", pollId);
      expect(b.amount).toBe(2);
      const bp = await payFor("alice", b);
      await approvePayment(t.ctx, "alice", bp.identifier);
      await completePayment(t.ctx, bp.identifier, { clientTxid: t.pi.submitTransaction(bp.identifier) });
    }
    const view = await getPollView(t.ctx, pollId, null);
    expect(view?.featured).toBe(true);
  });

  it("only the creator can boost", async () => {
    const { pollId, intent } = await createPollDraft(t.ctx, "alice", sampleDraft);
    const p = await payFor("alice", intent!);
    await approvePayment(t.ctx, "alice", p.identifier);
    await completePayment(t.ctx, p.identifier, { clientTxid: t.pi.submitTransaction(p.identifier) });
    await expect(startBoost(t.ctx, "bob", pollId)).rejects.toMatchObject({ status: 404 });
  });
});
