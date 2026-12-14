import type { Metadata } from "next";
import Link from "next/link";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "How it works" };

export default function About() {
  return (
    <article className="page prose" aria-labelledby="about-h">
      <h1 id="about-h" className="h1">
        How Headcount counts
      </h1>
      <p className="lead">
        Most online polls can be stuffed by anyone with a few spare accounts or a script. Headcount ties every vote to a Pi
        account, and the Pi Network allows one account per person.
      </p>

      <h2 className="h2">What we guarantee</h2>
      <ul className="checklist">
        <li>
          <strong>One vote per Pi account, per poll.</strong> Your Pi sign-in is checked with Pi&rsquo;s own servers, and the
          database refuses a second vote from the same account. Not even we can add votes through the app.
        </li>
        <li>
          <strong>Sealed results.</strong> While a poll is open you see the per-option counts only after you vote. Everyone
          sees the final count when it closes.
        </li>
        <li>
          <strong>No edits after posting.</strong> A question and its options can&rsquo;t be changed once the poll is live, so
          nobody can move the goalposts mid-vote.
        </li>
        <li>
          <strong>Real payments, verified.</strong> A poll goes live only after Pi Network confirms the posting fee on chain.
          Your receipt shows the transaction id.
        </li>
      </ul>

      <h2 className="h2">Where the guarantee stops</h2>
      <ul className="checklist is-limits">
        <li>
          <strong>Account, not identity.</strong> We count Pi accounts. Pi&rsquo;s rules allow one account per person and many
          accounts are identity-verified, but Pi does not tell apps whether a given account has passed KYC, so we can&rsquo;t
          promise it.
        </li>
        <li>
          <strong>Who votes is who shows up.</strong> A poll reflects the Pioneers who chose to answer, not a scientific sample
          of any population.
        </li>
        <li>
          <strong>Fees are not refundable</strong> once a poll is live. If a payment is interrupted, Headcount completes it
          and publishes your poll automatically the next time you open the app.
        </li>
        <li>
          <strong>Moderation.</strong> Polls reported by {env.reportHideThreshold} different accounts are hidden until we review
          them.
        </li>
      </ul>

      <h2 className="h2">Why there is a fee</h2>
      <p>
        Posting a poll costs {env.pollFeePi} π and featuring one at the top of the feed for {env.boostHours} hours costs{" "}
        {env.boostFeePi} π. The fee makes spam expensive and pays for running the service. Voting and reading are always free,
        and all payments are in Pi only.
      </p>

      <h2 className="h2">Reading without Pi Browser</h2>
      <p>
        Every public poll and every result can be read in any web browser, so you can share a link anywhere. To vote or ask,
        open Headcount in Pi Browser, where your Pi account lives.
      </p>
      <p>
        <Link href="/privacy">Privacy policy</Link> · <Link href="/terms">Terms of use</Link>
      </p>
    </article>
  );
}
