import { z } from "zod";
import { getCtx, session } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { approvePayment } from "@/lib/server/payments";

const body = z.object({ paymentId: z.string().min(1).max(128) });

export const POST = route(async (req) => {
  const s = await session(req);
  const { paymentId } = body.parse(await readJson(req));
  return Response.json(await approvePayment(await getCtx(), s.uid, paymentId));
});
