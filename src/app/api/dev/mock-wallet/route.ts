import { z } from "zod";
import { getMockPi } from "@/lib/pi";
import { optionalSession } from "@/lib/server/deps";
import { notFound, readJson, route, unauthorized } from "@/lib/server/errors";

const body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), amount: z.number(), memo: z.string(), metadata: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.literal("submit"), paymentId: z.string() }),
  z.object({ action: z.literal("cancel"), paymentId: z.string() }),
]);

/**
 * LOCAL DEVELOPMENT ONLY. Plays the part of the Pi wallet for the mock SDK so
 * the full approve/complete flow can be exercised on localhost. Returns 404
 * unless NEXT_PUBLIC_PI_MOCK=1, which env.ts refuses in production builds.
 */
export const POST = route(async (req) => {
  const mock = getMockPi();
  if (!mock) throw notFound();
  const s = await optionalSession(req);
  if (!s) throw unauthorized();
  const b = body.parse(await readJson(req));
  if (b.action === "create") return Response.json(mock.createUserPayment({ uid: s.uid, amount: b.amount, memo: b.memo, metadata: b.metadata }));
  if (b.action === "submit") return Response.json({ txid: mock.submitTransaction(b.paymentId) });
  await mock.cancelPayment(b.paymentId);
  return Response.json({ ok: true });
});
