import { z } from "zod";
import { getCtx } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { clientKey, rateLimit } from "@/lib/server/ratelimit";
import { completePayment } from "@/lib/server/payments";

const body = z.object({ paymentId: z.string().min(1).max(128) });

/**
 * Called from Pi.authenticate's onIncompletePaymentFound, which can fire before
 * our session exists. No session is required because nothing here trusts the
 * caller: we only act on the payment as Pi's API reports it, and only complete
 * it if it carries an on-chain transaction for one of our intents.
 */
export const POST = route(async (req) => {
  rateLimit(`incomplete:${clientKey(req)}`, 20, 60_000);
  const { paymentId } = body.parse(await readJson(req));
  const ctx = await getCtx();
  const p = await ctx.pi.getPayment(paymentId);
  if (!p.transaction) return Response.json({ status: "waiting_for_transaction" });
  return Response.json(await completePayment(ctx, paymentId));
});
