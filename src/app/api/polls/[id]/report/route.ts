import { getCtx, session } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { rateLimit } from "@/lib/server/ratelimit";
import { reportPoll } from "@/lib/server/polls";

export const POST = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const { id } = await params;
  const s = await session(req);
  rateLimit(`report:${s.uid}`, 20, 60 * 60_000);
  return Response.json(await reportPoll(await getCtx(), s.uid, id, await readJson(req)));
});
