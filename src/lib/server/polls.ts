import { and, asc, desc, eq, gt, inArray, isNull, lte, or, sql, count } from "drizzle-orm";
import { z } from "zod";
import { paymentIntents, pollOptions, polls, reports, users, votes, type Poll, type PollOption } from "../db/schema";
import type { Ctx, Tx } from "./context";
import { badRequest, conflict, forbidden, notFound } from "./errors";
import { newId } from "./ids";
import { track } from "./analytics";

export const DURATIONS = [1, 6, 24, 72, 168] as const;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export const draftSchema = z
  .object({
    question: z.string().transform(clean).pipe(z.string().min(8, "must be at least 8 characters").max(140, "must be 140 characters or fewer")),
    context: z
      .string()
      .optional()
      .transform((s) => (s ? clean(s) : ""))
      .pipe(z.string().max(280, "must be 280 characters or fewer")),
    options: z
      .array(z.string().transform(clean).pipe(z.string().min(1, "can't be empty").max(60, "must be 60 characters or fewer")))
      .min(2, "need at least 2 options")
      .max(6, "can have at most 6 options"),
    durationHours: z.number().refine((n) => (DURATIONS as readonly number[]).includes(n), "is not an allowed duration"),
    visibility: z.enum(["public", "unlisted"]),
  })
  .refine((d) => new Set(d.options.map((o) => o.toLowerCase())).size === d.options.length, {
    message: "must all be different",
    path: ["options"],
  });

export type DraftInput = z.input<typeof draftSchema>;

export interface IntentForClient {
  intentId: string;
  amount: number;
  memo: string;
  metadata: { intentId: string; kind: "poll_fee" | "boost"; pollId: string };
}

const MAX_UNPAID_DRAFTS = 5;

export async function upsertUser(ctx: Ctx, u: { uid: string; username: string; notificationsGranted: boolean }) {
  const now = ctx.now();
  await ctx.db
    .insert(users)
    .values({ uid: u.uid, username: u.username, notificationsGranted: u.notificationsGranted, createdAt: now, lastSeenAt: now })
    .onConflictDoUpdate({
      target: users.uid,
      set: { username: u.username, notificationsGranted: u.notificationsGranted, lastSeenAt: now },
    });
}

/**
 * Creates a poll that is not yet visible, plus the payment intent for its
 * posting fee. It goes live only when that payment completes.
 */
export async function createPollDraft(ctx: Ctx, uid: string, input: unknown): Promise<{ pollId: string; intent: IntentForClient | null }> {
  const d = draftSchema.parse(input);
  const [{ value: unpaid }] = await ctx.db
    .select({ value: count() })
    .from(polls)
    .where(and(eq(polls.creatorUid, uid), eq(polls.status, "awaiting_payment")));
  if (unpaid >= MAX_UNPAID_DRAFTS) {
    throw conflict("too_many_drafts", "You have several unpaid drafts. Finish or discard one from your profile first.");
  }

  const pollId = newId(10);
  const fee = ctx.cfg.pollFeePi;
  const intentId = newId(16);
  const now = ctx.now();

  await ctx.db.transaction(async (tx) => {
    await tx.insert(polls).values({
      id: pollId,
      creatorUid: uid,
      question: d.question,
      context: d.context || null,
      visibility: d.visibility,
      durationHours: d.durationHours,
      status: "awaiting_payment",
      createdAt: now,
    });
    await tx.insert(pollOptions).values(d.options.map((label, i) => ({ pollId, position: i, label })));
    if (fee > 0) {
      await tx.insert(paymentIntents).values({ id: intentId, uid, kind: "poll_fee", pollId, amount: fee.toFixed(7), createdAt: now });
    } else {
      await publishPoll(tx, pollId, now);
    }
  });
  await track(ctx.db, "poll_draft_created", { uid, pollId });
  return { pollId, intent: fee > 0 ? intentForClient(intentId, "poll_fee", pollId, fee) : null };
}

/** Returns the open fee intent for an unpaid draft so the creator can retry paying. */
export async function resumeDraftPayment(ctx: Ctx, uid: string, pollId: string): Promise<IntentForClient> {
  const poll = await getPollRow(ctx, pollId);
  if (!poll || poll.creatorUid !== uid) throw notFound("Draft not found.");
  if (poll.status !== "awaiting_payment") throw conflict("already_live", "This poll is already live.");
  const [intent] = await ctx.db
    .select()
    .from(paymentIntents)
    .where(and(eq(paymentIntents.pollId, pollId), eq(paymentIntents.kind, "poll_fee"), inArray(paymentIntents.status, ["open", "approved"])))
    .limit(1);
  if (!intent) throw conflict("no_open_intent", "This draft has no payment pending.");
  return intentForClient(intent.id, "poll_fee", pollId, Number(intent.amount));
}

export async function discardDraft(ctx: Ctx, uid: string, pollId: string) {
  const poll = await getPollRow(ctx, pollId);
  if (!poll || poll.creatorUid !== uid) throw notFound("Draft not found.");
  if (poll.status !== "awaiting_payment") throw conflict("already_live", "Live polls can't be discarded.");
  const [approved] = await ctx.db
    .select({ id: paymentIntents.id })
    .from(paymentIntents)
    .where(and(eq(paymentIntents.pollId, pollId), eq(paymentIntents.status, "approved")))
    .limit(1);
  // An approved intent may have a transaction in flight; keep it so the payment can still complete.
  if (approved) throw conflict("payment_in_flight", "A payment for this draft is in progress. Try again in a few minutes.");
  await ctx.db.transaction(async (tx) => {
    await tx.update(paymentIntents).set({ status: "cancelled" }).where(and(eq(paymentIntents.pollId, pollId), eq(paymentIntents.status, "open")));
    await tx.update(polls).set({ status: "removed" }).where(eq(polls.id, pollId));
  });
}

export async function startBoost(ctx: Ctx, uid: string, pollId: string): Promise<IntentForClient> {
  const poll = await getPollRow(ctx, pollId);
  if (!poll || poll.creatorUid !== uid) throw notFound("Poll not found.");
  if (poll.status !== "live" || poll.hidden) throw conflict("not_live", "Only live polls can be featured.");
  if (poll.visibility !== "public") throw conflict("unlisted", "Unlisted polls can't be featured.");
  if (!poll.closesAt || poll.closesAt <= ctx.now()) throw conflict("closed", "This poll has closed.");
  const intentId = newId(16);
  await ctx.db.insert(paymentIntents).values({
    id: intentId,
    uid,
    kind: "boost",
    pollId,
    amount: ctx.cfg.boostFeePi.toFixed(7),
    createdAt: ctx.now(),
  });
  return intentForClient(intentId, "boost", pollId, ctx.cfg.boostFeePi);
}

function intentForClient(intentId: string, kind: "poll_fee" | "boost", pollId: string, amount: number): IntentForClient {
  return {
    intentId,
    amount,
    memo: kind === "poll_fee" ? "Headcount: posting fee for one poll" : "Headcount: feature a poll for 24 hours",
    metadata: { intentId, kind, pollId },
  };
}

/** Effects applied inside the payment-completion transaction. */
export async function publishPoll(tx: Tx, pollId: string, now: Date) {
  const [p] = await tx.select().from(polls).where(eq(polls.id, pollId)).limit(1);
  if (!p || p.status !== "awaiting_payment") return;
  await tx
    .update(polls)
    .set({ status: "live", opensAt: now, closesAt: new Date(now.getTime() + p.durationHours * 3600_000) })
    .where(eq(polls.id, pollId));
}

export async function applyBoost(tx: Tx, pollId: string, now: Date, hours: number) {
  const [p] = await tx.select().from(polls).where(eq(polls.id, pollId)).limit(1);
  if (!p) return;
  const base = p.boostedUntil && p.boostedUntil > now ? p.boostedUntil : now;
  await tx
    .update(polls)
    .set({ boostedUntil: new Date(base.getTime() + hours * 3600_000) })
    .where(eq(polls.id, pollId));
}

async function getPollRow(ctx: Ctx, id: string): Promise<Poll | undefined> {
  if (!/^[A-Za-z0-9]{6,20}$/.test(id)) return undefined;
  const [p] = await ctx.db.select().from(polls).where(eq(polls.id, id)).limit(1);
  return p;
}

// ---------------------------------------------------------------- reading

export interface OptionView {
  id: number;
  label: string;
  votes: number | null; // null while results are sealed
}

export interface PollView {
  id: string;
  question: string;
  context: string | null;
  creator: string;
  visibility: "public" | "unlisted";
  status: Poll["status"];
  hidden: boolean;
  opensAt: string | null;
  closesAt: string | null;
  isOpen: boolean;
  featured: boolean;
  totalVotes: number;
  revealed: boolean;
  options: OptionView[];
  myVote: number | null;
  isCreator: boolean;
}

/**
 * The public view of a poll. Per-option counts stay sealed while the poll is
 * open unless the viewer has already voted: that keeps early results from
 * steering later voters, and gives everyone a reason to come back at close.
 */
export async function getPollView(ctx: Ctx, id: string, viewerUid?: string | null): Promise<PollView | null> {
  const p = await getPollRow(ctx, id);
  if (!p || p.status === "removed") return null;
  if (p.status === "awaiting_payment" && p.creatorUid !== viewerUid) return null;
  if (p.hidden && p.creatorUid !== viewerUid) return null;

  const now = ctx.now();
  const [opts, counts, creator, mine] = await Promise.all([
    ctx.db.select().from(pollOptions).where(eq(pollOptions.pollId, id)).orderBy(asc(pollOptions.position)),
    ctx.db.select({ optionId: votes.optionId, n: count() }).from(votes).where(eq(votes.pollId, id)).groupBy(votes.optionId),
    ctx.db.select({ username: users.username }).from(users).where(eq(users.uid, p.creatorUid)).limit(1),
    viewerUid
      ? ctx.db.select({ optionId: votes.optionId }).from(votes).where(and(eq(votes.pollId, id), eq(votes.uid, viewerUid))).limit(1)
      : Promise.resolve([] as { optionId: number }[]),
  ]);
  const byOption = new Map(counts.map((c) => [c.optionId, Number(c.n)]));
  const total = counts.reduce((s, c) => s + Number(c.n), 0);
  const isOpen = p.status === "live" && !!p.closesAt && p.closesAt > now;
  const myVote = mine[0]?.optionId ?? null;
  const revealed = p.status === "live" && (!isOpen || myVote !== null);

  return {
    id: p.id,
    question: p.question,
    context: p.context,
    creator: creator[0]?.username ?? "unknown",
    visibility: p.visibility,
    status: p.status,
    hidden: p.hidden,
    opensAt: p.opensAt?.toISOString() ?? null,
    closesAt: p.closesAt?.toISOString() ?? null,
    isOpen,
    featured: isOpen && !!p.boostedUntil && p.boostedUntil > now,
    totalVotes: total,
    revealed,
    options: opts.map((o: PollOption) => ({ id: o.id, label: o.label, votes: revealed ? byOption.get(o.id) ?? 0 : null })),
    myVote,
    isCreator: viewerUid === p.creatorUid,
  };
}

export interface FeedItem {
  id: string;
  question: string;
  creator: string;
  closesAt: string;
  isOpen: boolean;
  totalVotes: number;
  optionCount: number;
  featured: boolean;
  /** Only for closed polls: the leading option(s). */
  leader: { label: string; votes: number; tie: boolean } | null;
}

export async function listFeed(ctx: Ctx, tab: "open" | "results", limit = 30): Promise<{ featured: FeedItem[]; items: FeedItem[] }> {
  const now = ctx.now();
  const visible = and(eq(polls.status, "live"), eq(polls.visibility, "public"), eq(polls.hidden, false));
  const rows =
    tab === "open"
      ? await ctx.db.select().from(polls).where(and(visible, gt(polls.closesAt, now))).orderBy(asc(polls.closesAt)).limit(limit)
      : await ctx.db.select().from(polls).where(and(visible, lte(polls.closesAt, now))).orderBy(desc(polls.closesAt)).limit(limit);
  const featuredRows =
    tab === "open"
      ? await ctx.db
          .select()
          .from(polls)
          .where(and(visible, gt(polls.closesAt, now), gt(polls.boostedUntil, now)))
          .orderBy(desc(polls.boostedUntil))
          .limit(3)
      : [];
  const all = [...featuredRows, ...rows];
  const items = await hydrateFeed(ctx, all, now);
  const byId = new Map(items.map((i) => [i.id, i]));
  const featuredIds = new Set(featuredRows.map((r) => r.id));
  return {
    featured: featuredRows.map((r) => byId.get(r.id)!),
    items: rows.filter((r) => !featuredIds.has(r.id)).map((r) => byId.get(r.id)!),
  };
}

async function hydrateFeed(ctx: Ctx, rows: Poll[], now: Date): Promise<FeedItem[]> {
  if (rows.length === 0) return [];
  const ids = [...new Set(rows.map((r) => r.id))];
  const [counts, opts, creators] = await Promise.all([
    ctx.db.select({ pollId: votes.pollId, optionId: votes.optionId, n: count() }).from(votes).where(inArray(votes.pollId, ids)).groupBy(votes.pollId, votes.optionId),
    ctx.db.select().from(pollOptions).where(inArray(pollOptions.pollId, ids)),
    ctx.db.select({ uid: users.uid, username: users.username }).from(users).where(inArray(users.uid, [...new Set(rows.map((r) => r.creatorUid))])),
  ]);
  const names = new Map(creators.map((c) => [c.uid, c.username]));
  return rows.map((r) => {
    const isOpen = !!r.closesAt && r.closesAt > now;
    const pollCounts = counts.filter((c) => c.pollId === r.id);
    const pollOpts = opts.filter((o) => o.pollId === r.id);
    const total = pollCounts.reduce((s, c) => s + Number(c.n), 0);
    let leader: FeedItem["leader"] = null;
    if (!isOpen && total > 0) {
      const max = Math.max(...pollCounts.map((c) => Number(c.n)));
      const top = pollCounts.filter((c) => Number(c.n) === max);
      const label = pollOpts.find((o) => o.id === top[0].optionId)?.label ?? "";
      leader = { label, votes: max, tie: top.length > 1 };
    }
    return {
      id: r.id,
      question: r.question,
      creator: names.get(r.creatorUid) ?? "unknown",
      closesAt: r.closesAt!.toISOString(),
      isOpen,
      totalVotes: total,
      optionCount: pollOpts.length,
      featured: isOpen && !!r.boostedUntil && r.boostedUntil > now,
      leader,
    };
  });
}

// ---------------------------------------------------------------- voting

export async function castVote(ctx: Ctx, uid: string, pollId: string, optionId: unknown): Promise<PollView> {
  const opt = z.number().int().positive().parse(optionId);
  const p = await getPollRow(ctx, pollId);
  if (!p || p.status !== "live" || p.hidden) throw notFound("Poll not found.");
  if (!p.closesAt || p.closesAt <= ctx.now()) throw conflict("closed", "Voting has closed on this poll.");
  const [o] = await ctx.db
    .select({ id: pollOptions.id })
    .from(pollOptions)
    .where(and(eq(pollOptions.id, opt), eq(pollOptions.pollId, pollId)))
    .limit(1);
  if (!o) throw badRequest("bad_option", "That option isn't part of this poll.");

  // The (poll_id, uid) primary key is the one-account-one-vote guarantee.
  const inserted = await ctx.db
    .insert(votes)
    .values({ pollId, uid, optionId: opt, createdAt: ctx.now() })
    .onConflictDoNothing()
    .returning({ pollId: votes.pollId });
  if (inserted.length === 0) throw conflict("already_voted", "You've already voted on this poll. Each Pi account gets one vote.");
  await track(ctx.db, "vote_cast", { uid, pollId });
  return (await getPollView(ctx, pollId, uid))!;
}

// ---------------------------------------------------------------- profile

export async function listMine(ctx: Ctx, uid: string) {
  const now = ctx.now();
  const mine = await ctx.db
    .select()
    .from(polls)
    .where(and(eq(polls.creatorUid, uid), inArray(polls.status, ["awaiting_payment", "live"])))
    .orderBy(desc(polls.createdAt))
    .limit(50);
  const votedRows = await ctx.db
    .select({ poll: polls, votedAt: votes.createdAt })
    .from(votes)
    .innerJoin(polls, eq(polls.id, votes.pollId))
    .where(eq(votes.uid, uid))
    .orderBy(desc(votes.createdAt))
    .limit(50);
  const receipts = await ctx.db
    .select()
    .from(paymentIntents)
    .where(and(eq(paymentIntents.uid, uid), eq(paymentIntents.status, "completed")))
    .orderBy(desc(paymentIntents.completedAt))
    .limit(50);
  const created = await hydrateFeed(ctx, mine.filter((m) => m.status === "live"), now);
  return {
    drafts: mine
      .filter((m) => m.status === "awaiting_payment")
      .map((m) => ({ id: m.id, question: m.question, createdAt: m.createdAt.toISOString() })),
    created: created.map((c) => ({ ...c, hidden: mine.find((m) => m.id === c.id)?.hidden ?? false, visibility: mine.find((m) => m.id === c.id)!.visibility })),
    voted: (await hydrateFeed(ctx, votedRows.map((v) => v.poll).filter((p) => !p.hidden && p.status === "live"), now)),
    receipts: receipts.map((r) => ({
      id: r.id,
      kind: r.kind,
      pollId: r.pollId,
      amount: Number(r.amount),
      txid: r.txid,
      network: r.network,
      completedAt: r.completedAt?.toISOString() ?? null,
    })),
  };
}

// ---------------------------------------------------------------- moderation

export const reportSchema = z.object({ reason: z.enum(["spam", "abuse", "misleading", "other"]) });

export async function reportPoll(ctx: Ctx, uid: string, pollId: string, input: unknown) {
  const { reason } = reportSchema.parse(input);
  const p = await getPollRow(ctx, pollId);
  if (!p || p.status !== "live") throw notFound("Poll not found.");
  if (p.creatorUid === uid) throw forbidden("You can't report your own poll.");
  const inserted = await ctx.db.insert(reports).values({ pollId, uid, reason, createdAt: ctx.now() }).onConflictDoNothing().returning({ pollId: reports.pollId });
  if (inserted.length === 0) return { alreadyReported: true };
  await ctx.db
    .update(polls)
    .set({
      reportCount: sql`${polls.reportCount} + 1`,
      hidden: sql`${polls.hidden} OR ${polls.reportCount} + 1 >= ${ctx.cfg.reportHideThreshold}`,
    })
    .where(eq(polls.id, pollId));
  await track(ctx.db, "poll_reported", { uid, pollId, props: { reason } });
  return { alreadyReported: false };
}

export async function moderationQueue(ctx: Ctx) {
  const rows = await ctx.db
    .select()
    .from(polls)
    .where(and(eq(polls.status, "live"), or(eq(polls.hidden, true), gt(polls.reportCount, 0))))
    .orderBy(desc(polls.reportCount))
    .limit(100);
  return rows.map((r) => ({ id: r.id, question: r.question, reportCount: r.reportCount, hidden: r.hidden }));
}

export async function moderate(ctx: Ctx, pollId: string, action: "restore" | "remove") {
  const p = await getPollRow(ctx, pollId);
  if (!p) throw notFound();
  if (action === "remove") await ctx.db.update(polls).set({ status: "removed", hidden: true }).where(eq(polls.id, pollId));
  else {
    await ctx.db.delete(reports).where(eq(reports.pollId, pollId));
    await ctx.db.update(polls).set({ hidden: false, reportCount: 0 }).where(eq(polls.id, pollId));
  }
}

// ---------------------------------------------------------------- closing

/**
 * Finds polls that have closed and not yet been announced, marks them, and
 * sends a "results are in" notification to the creator and every voter who
 * granted the notification scope. Safe to run repeatedly.
 */
export async function announceClosedPolls(ctx: Ctx, batch = 50) {
  const now = ctx.now();
  const due = await ctx.db
    .select()
    .from(polls)
    .where(and(eq(polls.status, "live"), lte(polls.closesAt, now), isNull(polls.closeNotifiedAt)))
    .limit(batch);
  let sent = 0;
  for (const p of due) {
    // Claim the poll first so two concurrent runs can't both notify.
    const claimed = await ctx.db
      .update(polls)
      .set({ closeNotifiedAt: now })
      .where(and(eq(polls.id, p.id), isNull(polls.closeNotifiedAt)))
      .returning({ id: polls.id });
    if (claimed.length === 0 || p.hidden) continue;
    const voterRows = await ctx.db
      .select({ uid: users.uid })
      .from(votes)
      .innerJoin(users, eq(users.uid, votes.uid))
      .where(and(eq(votes.pollId, p.id), eq(users.notificationsGranted, true)));
    const [creator] = await ctx.db.select().from(users).where(eq(users.uid, p.creatorUid)).limit(1);
    const recipients = new Set(voterRows.map((v) => v.uid));
    if (creator?.notificationsGranted) recipients.add(creator.uid);
    if (recipients.size === 0) continue;
    const short = p.question.length > 60 ? `${p.question.slice(0, 57)}…` : p.question;
    const notes = [...recipients].map((uid) => ({
      user_uid: uid,
      title: "The results are in",
      body: `"${short}" has closed. See how everyone voted.`,
      subroute: `/p/${p.id}`,
    }));
    try {
      await ctx.pi.notify(notes);
      sent += notes.length;
    } catch (err) {
      console.warn("[notify] failed for poll", p.id, err);
    }
  }
  return { polls: due.length, notificationsSent: sent };
}
