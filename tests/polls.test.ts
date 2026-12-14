import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { makeCtx, sampleDraft } from "./helpers";
import { announceClosedPolls, castVote, createPollDraft, getPollView, listFeed, reportPoll, draftSchema } from "@/lib/server/polls";
import { approvePayment, completePayment } from "@/lib/server/payments";

let t: Awaited<ReturnType<typeof makeCtx>>;
beforeEach(async () => {
  t = await makeCtx();
});
afterEach(async () => {
  await t.close();
});

async function livePoll(draft = sampleDraft) {
  const { pollId, intent } = await createPollDraft(t.ctx, "alice", draft);
  const p = t.pi.createUserPayment({ uid: "alice", ...intent! });
  await approvePayment(t.ctx, "alice", p.identifier);
  await completePayment(t.ctx, p.identifier, { clientTxid: t.pi.submitTransaction(p.identifier) });
  return (await getPollView(t.ctx, pollId, "alice"))!;
}

describe("drafts", () => {
  it("normalises whitespace and rejects duplicate options", () => {
    const ok = draftSchema.parse({ ...sampleDraft, question: "  Where   should we   meet next time?  " });
    expect(ok.question).toBe("Where should we meet next time?");
    expect(() => draftSchema.parse({ ...sampleDraft, options: ["Park", "park"] })).toThrow();
    expect(() => draftSchema.parse({ ...sampleDraft, options: ["Only one"] })).toThrow();
    expect(() => draftSchema.parse({ ...sampleDraft, durationHours: 5 })).toThrow();
  });
});

describe("voting", () => {
  it("allows exactly one vote per Pi account", async () => {
    const poll = await livePoll();
    await castVote(t.ctx, "bob", poll.id, poll.options[0].id);
    await expect(castVote(t.ctx, "bob", poll.id, poll.options[1].id)).rejects.toMatchObject({ code: "already_voted" });
    const view = await getPollView(t.ctx, poll.id, "bob");
    expect(view?.totalVotes).toBe(1);
    expect(view?.myVote).toBe(poll.options[0].id);
  });

  it("seals per-option results until you vote or the poll closes", async () => {
    const poll = await livePoll();
    await castVote(t.ctx, "bob", poll.id, poll.options[0].id);
    const outsider = await getPollView(t.ctx, poll.id, null);
    expect(outsider?.revealed).toBe(false);
    expect(outsider?.options.every((o) => o.votes === null)).toBe(true);
    expect(outsider?.totalVotes).toBe(1);

    const voter = await getPollView(t.ctx, poll.id, "bob");
    expect(voter?.revealed).toBe(true);
    expect(voter?.options[0].votes).toBe(1);

    t.advance(25 * 3600_000);
    const after = await getPollView(t.ctx, poll.id, null);
    expect(after?.isOpen).toBe(false);
    expect(after?.revealed).toBe(true);
  });

  it("rejects votes after close and options from another poll", async () => {
    const a = await livePoll();
    const b = await livePoll({ ...sampleDraft, question: "Which day works best for the meetup?" });
    await expect(castVote(t.ctx, "bob", a.id, b.options[0].id)).rejects.toMatchObject({ code: "bad_option" });
    t.advance(25 * 3600_000);
    await expect(castVote(t.ctx, "bob", a.id, a.options[0].id)).rejects.toMatchObject({ code: "closed" });
  });

  it("feed lists open polls, then moves closed ones to results with the leader", async () => {
    const poll = await livePoll();
    await castVote(t.ctx, "bob", poll.id, poll.options[1].id);
    await castVote(t.ctx, "carol", poll.id, poll.options[1].id);
    expect((await listFeed(t.ctx, "open")).items.map((i) => i.id)).toContain(poll.id);
    t.advance(25 * 3600_000);
    const results = await listFeed(t.ctx, "results");
    expect(results.items[0].leader).toEqual({ label: "Co-working space", votes: 2, tie: false });
  });
});

describe("moderation and notifications", () => {
  it("hides a poll after enough distinct reports", async () => {
    await t.ctx.db.execute("insert into users (uid, username) values ('dan','dan')");
    const poll = await livePoll();
    for (const uid of ["bob", "carol", "bob"]) await reportPoll(t.ctx, uid, poll.id, { reason: "spam" });
    expect(await getPollView(t.ctx, poll.id, null)).not.toBeNull(); // bob counted once: 2 distinct reports
    await reportPoll(t.ctx, "dan", poll.id, { reason: "spam" });
    expect(await getPollView(t.ctx, poll.id, null)).toBeNull();
    expect(await getPollView(t.ctx, poll.id, "alice")).not.toBeNull(); // creator still sees it
  });

  it("announces closed polls once, only to accounts that allowed notifications", async () => {
    const poll = await livePoll();
    await castVote(t.ctx, "bob", poll.id, poll.options[0].id);
    await castVote(t.ctx, "carol", poll.id, poll.options[0].id);
    t.advance(25 * 3600_000);
    await announceClosedPolls(t.ctx);
    await announceClosedPolls(t.ctx);
    const to = t.pi.sentNotifications.map((n) => n.user_uid).sort();
    expect(to).toEqual(["alice", "bob"]);
    expect(t.pi.sentNotifications[0].subroute).toBe(`/p/${poll.id}`);
  });
});
