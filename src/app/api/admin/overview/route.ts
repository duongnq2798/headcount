import { adminSession, getCtx } from "@/lib/server/deps";
import { route } from "@/lib/server/errors";
import { productMetrics } from "@/lib/server/metrics";
import { moderationQueue } from "@/lib/server/polls";

export const GET = route(async (req) => {
  await adminSession(req);
  const ctx = await getCtx();
  const [metrics, queue] = await Promise.all([productMetrics(ctx), moderationQueue(ctx)]);
  return Response.json({ metrics, queue }, { headers: { "Cache-Control": "private, no-store" } });
});
