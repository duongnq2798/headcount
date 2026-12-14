import { HttpError } from "./errors";

/**
 * Fixed-window limiter held in process memory. It is a speed bump against
 * scripted abuse, not a guarantee: each server instance keeps its own counts.
 * The hard guarantees (one vote per account, paid posting) live in the database.
 */
const windows = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const w = windows.get(key);
  if (!w || w.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    if (windows.size > 50_000) {
      for (const [k, v] of windows) if (v.resetAt <= now) windows.delete(k);
    }
    return;
  }
  w.count++;
  if (w.count > limit) throw new HttpError(429, "rate_limited", "Slow down a little and try again in a moment.");
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "local";
}
