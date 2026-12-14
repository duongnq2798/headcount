import { z } from "zod";
import { adminSession, getCtx } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { moderate } from "@/lib/server/polls";

const body = z.object({ pollId: z.string().min(1).max(32), action: z.enum(["restore", "remove"]) });

export const POST = route(async (req) => {
  await adminSession(req);
  const { pollId, action } = body.parse(await readJson(req));
  await moderate(await getCtx(), pollId, action);
  return Response.json({ ok: true });
});
