"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { FeedItem } from "@/lib/server/polls";
import { usePi } from "./PiProvider";
import { FeedList } from "./FeedList";
import { UserText } from "./UserText";

interface Activity {
  drafts: { id: string; question: string; createdAt: string }[];
  created: (FeedItem & { hidden: boolean; visibility: string })[];
  voted: FeedItem[];
  receipts: { id: string; kind: "poll_fee" | "boost"; pollId: string; amount: number; txid: string | null; network: string | null; completedAt: string | null }[];
}

/** Long ids shown in full, in groups of four, so two can be compared by eye. */
function Grouped({ value }: { value: string }) {
  return (
    <span className="ledger grouped">
      <span aria-hidden="true">{value.match(/.{1,4}/g)?.join(" ")}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

export function Profile() {
  const { user, env, signIn, signOut, signingIn, api, authError } = usePi();
  const [data, setData] = useState<Activity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"polls" | "votes" | "receipts">("polls");

  const load = useCallback(() => {
    api<Activity>("/api/me/activity")
      .then(setData)
      .catch((e) => setError(e.message));
  }, [api]);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (env === "detecting") return <div className="skeleton" aria-hidden="true" />;
  if (!user)
    return (
      <section className="page empty" aria-labelledby="me-h">
        <h1 id="me-h" className="title">
          Your polls, votes and receipts
        </h1>
        <p>Sign in with your Pi account to see what you&rsquo;ve asked and answered. We only store your Pi username.</p>
        <button type="button" className="btn btn-ink" onClick={() => void signIn()} disabled={signingIn}>
          {signingIn ? "Signing in…" : "Sign in with Pi"}
        </button>
        {authError && <p className="error">{authError}</p>}
      </section>
    );

  const discard = async (id: string) => {
    try {
      await api(`/api/polls/${id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't discard.");
    }
  };

  return (
    <section className="page" aria-labelledby="me-h">
      <div className="section-head">
        <h1 id="me-h" className="h1">
          <span className="ledger">@</span>
          <UserText>{user.username}</UserText>
        </h1>
        <div className="row-gap">
          {user.isAdmin && (
            <Link href="/admin" className="btn btn-quiet btn-small">
              Admin
            </Link>
          )}
          <button type="button" className="btn btn-quiet btn-small" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Your activity">
        {(
          [
            ["polls", "Asked"],
            ["votes", "Voted"],
            ["receipts", "Receipts"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!data ? (
        <div className="skeleton" aria-hidden="true" />
      ) : tab === "polls" ? (
        <>
          {data.drafts.length > 0 && (
            <div className="drafts">
              <h2 className="title">Not live yet</h2>
              <ul className="feed">
                {data.drafts.map((d) => (
                  <li key={d.id} className="slip slip-draft">
                    <span className="slip-q">
                      <UserText>{d.question}</UserText>
                    </span>
                    <span className="row-gap">
                      <Link href={`/p/${d.id}`} className="btn btn-accent btn-small">
                        Finish posting
                      </Link>
                      <button type="button" className="btn btn-link" onClick={() => discard(d.id)}>
                        Discard
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <FeedList items={data.created} emptyTitle="You haven't asked anything yet" emptyBody="Your live and closed polls will appear here." emptyAction={{ href: "/new", label: "Ask a question" }} />
        </>
      ) : tab === "votes" ? (
        <>
          <p className="muted small">Only you can see this list. Other people see totals, never who voted for what.</p>
          <FeedList items={data.voted} emptyTitle="No votes yet" emptyBody="Polls you vote on will appear here, so you can come back for the results." emptyAction={{ href: "/", label: "See open polls" }} />
        </>
      ) : data.receipts.length === 0 ? (
        <div className="empty">
          <h2 className="title">No payments yet</h2>
          <p>Every Pi payment you make on Headcount is listed here with its blockchain transaction id.</p>
        </div>
      ) : (
        <ul className="receipts">
          {data.receipts.map((r) => (
            <li key={r.id} className="receipt">
              <div className="receipt-row">
                <strong>{r.kind === "poll_fee" ? "Posting fee" : "Featured poll"}</strong>
                <span className="ledger">{r.amount} π</span>
              </div>
              <p className="small">
                For <Link href={`/p/${r.pollId}`}>this poll</Link> · {r.network ?? "Pi"} ·{" "}
                {r.completedAt && <time dateTime={r.completedAt}>{new Date(r.completedAt).toLocaleString()}</time>}
              </p>
              {r.txid && (
                <p className="small">
                  Transaction <Grouped value={r.txid} />
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
