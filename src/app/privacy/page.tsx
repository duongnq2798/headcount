import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

const UPDATED = "2026-12-14";

export default function Privacy() {
  const contact = process.env.NEXT_PUBLIC_CONTACT ?? "";
  return (
    <article className="page prose" aria-labelledby="privacy-h">
      <h1 id="privacy-h" className="h1">
        Privacy policy
      </h1>
      <p className="ledger muted">Last updated {UPDATED}</p>
      <p className="lead">Headcount collects as little as it can and sells nothing. Here is all of it.</p>

      <h2 className="h2">What we store</h2>
      <ul>
        <li>
          <strong>Your Pi user id and Pi username</strong>, received from Pi Network when you sign in. The id is specific to
          Headcount. We use it to make sure each account votes once and to show your polls.
        </li>
        <li>
          <strong>Whether you allowed in-app notifications</strong>, so we only notify accounts that agreed.
        </li>
        <li>
          <strong>What you do in the app</strong>: polls you post, the option you chose on each poll, reports you file, and
          the time of each.
        </li>
        <li>
          <strong>Payments</strong>: amount, purpose, Pi payment id, blockchain transaction id and network.
        </li>
        <li>
          <strong>Usage events</strong> (for example &ldquo;signed in&rdquo;, &ldquo;voted&rdquo;, &ldquo;poll viewed&rdquo;)
          with a timestamp and, when you are signed in, your Pi user id. We use them to count active users and improve the
          app.
        </li>
      </ul>

      <h2 className="h2">What we never collect</h2>
      <p>
        No email address, phone number, real name, wallet address, location, contacts or device identifiers. No cookies are
        set for tracking, and there are no third-party analytics, ads or tracking scripts. We do not store IP addresses in our
        database.
      </p>

      <h2 className="h2">Who can see what</h2>
      <ul>
        <li>Everyone can see a public poll, its creator&rsquo;s Pi username, total votes, and results when unsealed.</li>
        <li>
          No other user can see which option you chose: only you see your list of votes, and results are published as totals
          only. The people who run Headcount can see individual votes in the database, and use that access only to operate
          and protect the service.
        </li>
        <li>
          Pi Network processes your sign-in and payments under its own privacy policy. Our hosting and database providers
          store the data above on our behalf.
        </li>
      </ul>

      <h2 className="h2">Notifications</h2>
      <p>
        If you allow it in Pi Browser, we send an in-app notification when a poll you asked or voted on closes. Nothing else.
      </p>

      <h2 className="h2">Keeping and deleting data</h2>
      <p>
        Polls and votes are kept so that results stay correct. You can ask us to delete your account data; we will remove
        your username and unlink your user id from your activity, keeping only anonymous vote totals and the payment records
        we must keep.
        {contact ? (
          <>
            {" "}
            Contact: <span className="ledger">{contact}</span>.
          </>
        ) : (
          " Contact us through the developer contact shown in Headcount's Pi app listing."
        )}
      </p>

      <h2 className="h2">Changes</h2>
      <p>If this policy changes, we update the date above and describe the change on this page.</p>
    </article>
  );
}
