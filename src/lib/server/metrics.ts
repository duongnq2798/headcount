import { sql } from "drizzle-orm";
import type { Ctx } from "./context";

async function scalar(ctx: Ctx, q: ReturnType<typeof sql>): Promise<number> {
  const res = (await ctx.db.execute(q)) as unknown as { rows?: Record<string, unknown>[] } | Record<string, unknown>[];
  const rows = Array.isArray(res) ? res : res.rows ?? [];
  return Number(Object.values(rows[0] ?? { v: 0 })[0] ?? 0);
}

async function rows<T>(ctx: Ctx, q: ReturnType<typeof sql>): Promise<T[]> {
  const res = (await ctx.db.execute(q)) as unknown as { rows?: T[] } | T[];
  return Array.isArray(res) ? res : res.rows ?? [];
}

/**
 * Honest product metrics, computed from real rows only. "Active" means the
 * account did something (signed in, voted, created, paid) — page views by
 * anonymous visitors are counted separately and never as users.
 */
export async function productMetrics(ctx: Ctx) {
  const now = ctx.now().toISOString();
  const [users, activated, creators, dau, wau, mau, votes, livePolls, openPolls, paidPolls, revenue, views7d] = await Promise.all([
    scalar(ctx, sql`select count(*) from users`),
    scalar(ctx, sql`select count(distinct uid) from votes`),
    scalar(ctx, sql`select count(distinct creator_uid) from polls where status = 'live'`),
    scalar(ctx, sql`select count(distinct uid) from events where uid is not null and created_at > ${now}::timestamptz - interval '1 day'`),
    scalar(ctx, sql`select count(distinct uid) from events where uid is not null and created_at > ${now}::timestamptz - interval '7 days'`),
    scalar(ctx, sql`select count(distinct uid) from events where uid is not null and created_at > ${now}::timestamptz - interval '30 days'`),
    scalar(ctx, sql`select count(*) from votes`),
    scalar(ctx, sql`select count(*) from polls where status = 'live'`),
    scalar(ctx, sql`select count(*) from polls where status = 'live' and closes_at > ${now}::timestamptz`),
    scalar(ctx, sql`select count(*) from payment_intents where status = 'completed' and kind = 'poll_fee'`),
    scalar(ctx, sql`select coalesce(sum(amount), 0) from payment_intents where status = 'completed'`),
    scalar(ctx, sql`select count(*) from events where name = 'poll_view' and created_at > ${now}::timestamptz - interval '7 days'`),
  ]);

  // Weekly cohorts: of the accounts first seen in week W, how many were active again 7–13 days later.
  const cohorts = await rows<{ week: string; size: number; retained: number }>(
    ctx,
    sql`
      with c as (select uid, date_trunc('week', created_at) as week, created_at from users)
      select to_char(c.week, 'YYYY-MM-DD') as week,
             count(*)::int as size,
             count(*) filter (where exists (
               select 1 from events e where e.uid = c.uid
                 and e.created_at >= c.created_at + interval '7 days'
                 and e.created_at <  c.created_at + interval '14 days'))::int as retained
      from c group by c.week order by c.week desc limit 8`,
  );

  const daily = await rows<{ day: string; votes: number; signins: number; polls: number }>(
    ctx,
    sql`
      select to_char(d, 'YYYY-MM-DD') as day,
        (select count(*) from events where name = 'vote_cast' and created_at >= d and created_at < d + interval '1 day')::int as votes,
        (select count(distinct uid) from events where name = 'sign_in' and created_at >= d and created_at < d + interval '1 day')::int as signins,
        (select count(*) from events where name = 'poll_published' and created_at >= d and created_at < d + interval '1 day')::int as polls
      from generate_series(date_trunc('day', ${now}::timestamptz) - interval '13 days', date_trunc('day', ${now}::timestamptz), interval '1 day') d
      order by d`,
  );

  return {
    users,
    activatedUsers: activated,
    creators,
    dau,
    wau,
    mau,
    votes,
    livePolls,
    openPolls,
    paidPolls,
    revenuePi: revenue,
    anonymousPollViews7d: views7d,
    cohorts,
    daily,
  };
}
