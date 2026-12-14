import { z } from "zod";
import { env } from "@/lib/env";
import { getCtx } from "@/lib/server/deps";
import { readJson, route, unauthorized } from "@/lib/server/errors";
import { PiApiError } from "@/lib/pi/types";
import { clientKey, rateLimit } from "@/lib/server/ratelimit";
import { createSessionToken } from "@/lib/server/session";
import { upsertUser } from "@/lib/server/polls";
import { track } from "@/lib/server/analytics";

const body = z.object({ accessToken: z.string().min(10).max(4096) });

/**
 * Exchanges a Pi access token for a Headcount session. The token is verified
 * by calling Pi's /v2/me — we never trust the uid/username the client reports.
 */
export const POST = route(async (req) => {
  rateLimit(`auth:${clientKey(req)}`, 20, 60_000);
  const { accessToken } = body.parse(await readJson(req));
  const ctx = await getCtx();
  // Only a 401 from /me means the *user's* token is bad; other Pi errors are ours (502).
  const me = await ctx.pi.me(accessToken).catch((err) => {
    if ((err as PiApiError)?.name === "PiApiError" && (err as PiApiError).status === 401) throw unauthorized("Your Pi sign-in has expired. Please try again.");
    throw err;
  });
  const username = me.username ?? `pioneer-${me.uid.slice(0, 6)}`;
  const notificationsGranted = me.credentials.scopes.includes("in_app_notifications");
  await upsertUser(ctx, { uid: me.uid, username, notificationsGranted });
  await track(ctx.db, "sign_in", { uid: me.uid });
  const { token, expiresAt } = await createSessionToken({ uid: me.uid, username }, env.sessionSecret);
  return Response.json({ token, expiresAt, user: { uid: me.uid, username, isAdmin: env.adminUids.includes(me.uid) } });
});
