import { getCtx, session } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { rateLimit } from "@/lib/server/ratelimit";
import { createPollDraft } from "@/lib/server/polls";

export const POST = route(async (req) => {
  const s = await session(req);
  rateLimit(`draft:${s.uid}`, 10, 10 * 60_000);
  return Response.json(await createPollDraft(await getCtx(), s.uid, await readJson(req)), { status: 201 });
});
