import { getCtx, session } from "@/lib/server/deps";
import { route } from "@/lib/server/errors";
import { rateLimit } from "@/lib/server/ratelimit";
import { startBoost } from "@/lib/server/polls";

export const POST = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const { id } = await params;
  const s = await session(req);
  rateLimit(`boost:${s.uid}`, 10, 10 * 60_000);
  return Response.json(await startBoost(await getCtx(), s.uid, id), { status: 201 });
});
