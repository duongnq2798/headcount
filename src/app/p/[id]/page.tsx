import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCtx } from "@/lib/server/deps";
import { getPollView } from "@/lib/server/polls";
import { track } from "@/lib/server/analytics";
import { PollBallot } from "@/components/PollBallot";
import { cleanUserText } from "@/components/UserText";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

const load = cache(async (id: string) => getPollView(await getCtx(), id, null));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const poll = await load((await params).id);
  if (!poll) return { title: "Poll", robots: { index: false } };
  const q = cleanUserText(poll.question, 140);
  const description = poll.isOpen
    ? `${poll.totalVotes} ${poll.totalVotes === 1 ? "vote" : "votes"} so far. One vote per Pi account; results sealed until you vote.`
    : `Final results from ${poll.totalVotes} Pi ${poll.totalVotes === 1 ? "account" : "accounts"}.`;
  return {
    title: q,
    description,
    openGraph: { title: q, description },
    robots: poll.visibility === "unlisted" ? { index: false } : undefined,
  };
}

export default async function PollPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const poll = await load(id);
  // Unpaid drafts are only visible to their creator, so the server render (which
  // knows no viewer) shows a placeholder the client replaces after sign-in.
  if (!poll) return <DraftOrMissing id={id} />;
  void track((await getCtx()).db, "poll_view", { pollId: id });
  return <PollBallot initial={poll} boostFee={env.boostFeePi} boostHours={env.boostHours} />;
}

async function DraftOrMissing({ id }: { id: string }) {
  const { DraftLoader } = await import("@/components/DraftLoader");
  if (!/^[A-Za-z0-9]{6,20}$/.test(id)) notFound();
  return <DraftLoader id={id} boostFee={env.boostFeePi} boostHours={env.boostHours} />;
}
