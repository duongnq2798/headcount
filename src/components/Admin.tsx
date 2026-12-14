"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePi } from "./PiProvider";
import { UserText } from "./UserText";

interface Overview {
  metrics: Record<string, number> & {
    cohorts: { week: string; size: number; retained: number }[];
    daily: { day: string; votes: number; signins: number; polls: number }[];
  };
  queue: { id: string; question: string; reportCount: number; hidden: boolean }[];
}

const LABELS: [string, string][] = [
  ["users", "Signed-in accounts"],
  ["activatedUsers", "Accounts that voted"],
  ["creators", "Accounts that asked"],
  ["dau", "Active today"],
  ["wau", "Active in 7 days"],
  ["mau", "Active in 30 days"],
  ["votes", "Votes cast"],
  ["openPolls", "Open polls"],
  ["paidPolls", "Paid polls"],
  ["revenuePi", "Pi received"],
  ["anonymousPollViews7d", "Poll page views, 7 days"],
];

/** Real counts from the database. Nothing here is estimated or padded. */
export function Admin() {
  const { user, api } = usePi();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    api<Overview>("/api/admin/overview").then(setData).catch((e) => setError(e.message));
  }, [api]);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (!user) return <p className="page">Sign in as an admin to continue.</p>;
  if (error) return <p className="page error">{error}</p>;
  if (!data) return <div className="skeleton" aria-hidden="true" />;
  const act = async (pollId: string, action: "restore" | "remove") => {
    await api("/api/admin/moderate", { method: "POST", body: JSON.stringify({ pollId, action }) });
    load();
  };
  return (
    <section className="page" aria-labelledby="admin-h">
      <h1 id="admin-h" className="h1">
        Metrics
      </h1>
      <dl className="metrics">
        {LABELS.map(([k, label]) => (
          <div key={k}>
            <dt>{label}</dt>
            <dd className="ledger">{data.metrics[k]}</dd>
          </div>
        ))}
      </dl>
      <h2 className="h2">Last 14 days</h2>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Sign-ins</th>
            <th scope="col">Votes</th>
            <th scope="col">Polls published</th>
          </tr>
        </thead>
        <tbody className="ledger">
          {data.metrics.daily.map((d) => (
            <tr key={d.day}>
              <td>{d.day}</td>
              <td>{d.signins}</td>
              <td>{d.votes}</td>
              <td>{d.polls}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="h2">Week-2 retention by signup week</h2>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Week of</th>
            <th scope="col">New accounts</th>
            <th scope="col">Active again on days 7–13</th>
          </tr>
        </thead>
        <tbody className="ledger">
          {data.metrics.cohorts.map((c) => (
            <tr key={c.week}>
              <td>{c.week}</td>
              <td>{c.size}</td>
              <td>
                {c.retained} {c.size ? `(${Math.round((c.retained / c.size) * 100)}%)` : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="h2">Moderation</h2>
      {data.queue.length === 0 ? (
        <p className="muted">No reported polls.</p>
      ) : (
        <ul className="feed">
          {data.queue.map((q) => (
            <li key={q.id} className="slip">
              <Link href={`/p/${q.id}`} className="slip-q">
                <UserText>{q.question}</UserText>
              </Link>
              <span className="ledger small">
                {q.reportCount} reports · {q.hidden ? "hidden" : "visible"}
              </span>
              <span className="row-gap">
                <button type="button" className="btn btn-quiet btn-small" onClick={() => act(q.id, "restore")}>
                  Restore
                </button>
                <button type="button" className="btn btn-accent btn-small" onClick={() => act(q.id, "remove")}>
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
