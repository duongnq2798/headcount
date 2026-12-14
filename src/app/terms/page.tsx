import type { Metadata } from "next";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Terms of use" };

export default function Terms() {
  return (
    <article className="page prose" aria-labelledby="terms-h">
      <h1 id="terms-h" className="h1">
        Terms of use
      </h1>
      <p className="ledger muted">Last updated 2026-12-14</p>
      <ol>
        <li>
          <strong>The service.</strong> Headcount lets Pi Network users post polls and vote, one vote per Pi account per poll.
          It is an independent app that works on the Pi Network and is not operated by Pi Network.
        </li>
        <li>
          <strong>Accounts.</strong> You sign in with your Pi account through Pi&rsquo;s official sign-in. Don&rsquo;t use
          accounts that aren&rsquo;t yours or try to vote more than once.
        </li>
        <li>
          <strong>Payments.</strong> Posting a poll costs {env.pollFeePi} π; featuring a poll costs {env.boostFeePi} π for{" "}
          {env.boostHours} hours. Prices are shown before you pay. Payments are made in Pi only, through the Pi wallet, and are
          not refundable once the poll is live or featured. Fees buy the posting or featuring service, not any share of
          revenue or investment return.
        </li>
        <li>
          <strong>Your content.</strong> You are responsible for the polls you post. No harassment, hate, sexual content,
          personal information about others, scams, illegal content, or polls that offer prizes, betting or financial returns.
          You let us display your poll and its results in the app and in shared previews.
        </li>
        <li>
          <strong>Moderation.</strong> We may hide or remove polls that break these rules, without refunding fees. Polls reported
          by several accounts are hidden automatically pending review.
        </li>
        <li>
          <strong>Results.</strong> Poll results show how participating accounts voted. They are not scientific surveys,
          official decisions or advice.
        </li>
        <li>
          <strong>Availability.</strong> We aim to keep Headcount running but provide it as is, without warranties, and our
          liability is limited to the fees you paid in the last 30 days.
        </li>
        <li>
          <strong>Changes.</strong> We may update these terms; the date above shows the latest version.
        </li>
      </ol>
    </article>
  );
}
