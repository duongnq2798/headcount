import type { Metadata } from "next";
import { CreatePoll } from "@/components/CreatePoll";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Ask a question" };
export const dynamic = "force-dynamic";

export default function NewPollPage() {
  return (
    <section className="page" aria-labelledby="new-h">
      <h1 id="new-h" className="h1">
        Ask a question
      </h1>
      <p className="lead">Keep it short and fair. Every Pi account that answers gets one vote.</p>
      <CreatePoll fee={env.pollFeePi} />
    </section>
  );
}
