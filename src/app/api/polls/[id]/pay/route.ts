import { getCtx, session } from "@/lib/server/deps";
import { route } from "@/lib/server/errors";
import { resumeDraftPayment } from "@/lib/server/polls";

/** Returns the pending posting-fee payment for an unpaid draft so it can be retried. */
export const POST = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const { id } = await params;
  const s = await session(req);
  return Response.json(await resumeDraftPayment(await getCtx(), s.uid, id));
});
