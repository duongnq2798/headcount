import { timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { getCtx } from "@/lib/server/deps";
import { forbidden, route } from "@/lib/server/errors";
import { announceClosedPolls } from "@/lib/server/polls";
import { reconcilePayments } from "@/lib/server/payments";

function authorized(req: Request) {
  if (!env.cronSecret) return !env.isProd; // open on localhost only
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${env.cronSecret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Run every few minutes: announces closed polls and repairs interrupted payments. */
export const GET = route(async (req) => {
  if (!authorized(req)) throw forbidden();
  const ctx = await getCtx();
  const [closed, payments] = await Promise.all([announceClosedPolls(ctx), reconcilePayments(ctx)]);
  return Response.json({ closed, payments });
});
