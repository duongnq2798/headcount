import { z } from "zod";
import { getCtx, session } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { completePayment } from "@/lib/server/payments";

const body = z.object({ paymentId: z.string().min(1).max(128), txid: z.string().min(1).max(256) });

export const POST = route(async (req) => {
  const s = await session(req);
  const { paymentId, txid } = body.parse(await readJson(req));
  return Response.json(await completePayment(await getCtx(), paymentId, { sessionUid: s.uid, clientTxid: txid }));
});
