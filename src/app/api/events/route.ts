import { z } from "zod";
import { getCtx, optionalSession } from "@/lib/server/deps";
import { readJson, route } from "@/lib/server/errors";
import { clientKey, rateLimit } from "@/lib/server/ratelimit";
import { track } from "@/lib/server/analytics";

const body = z.object({ name: z.enum(["poll_shared"]), pollId: z.string().regex(/^[A-Za-z0-9]{6,20}$/) });

/** The only client-reported event. Everything else is recorded server-side where it happens. */
export const POST = route(async (req) => {
  rateLimit(`event:${clientKey(req)}`, 30, 60_000);
  const { name, pollId } = body.parse(await readJson(req));
  const s = await optionalSession(req);
  await track((await getCtx()).db, name, { uid: s?.uid, pollId });
  return Response.json({ ok: true });
});
