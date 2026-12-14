import { z } from "zod";
import { getCtx, session } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { rateLimit } from "@/lib/server/ratelimit";
import { castVote } from "@/lib/server/polls";

const body = z.object({ optionId: z.number().int().positive() });

export const POST = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const { id } = await params;
  const s = await session(req);
  rateLimit(`vote:${s.uid}`, 30, 60_000);
  const { optionId } = body.parse(await readJson(req));
  return Response.json(await castVote(await getCtx(), s.uid, id, optionId));
});
