"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { PollView } from "@/lib/server/polls";
import { ApiError, PayError, usePi, type PayPhase } from "./PiProvider";
import { HoldButton } from "./HoldButton";
import { Countdown } from "./Countdown";
import { Handle, UserText } from "./UserText";
import { Tally } from "./Tally";
import { appUrl } from "@/lib/client/config";

const PAY_COPY: Record<PayPhase, string> = {
  wallet: "Confirm in your Pi wallet…",
  approving: "Checking the payment…",
  signing: "Waiting for your signature…",
  completing: "Recording on Pi Network…",
};

export function PollBallot({ initial, boostFee, boostHours }: { initial: PollView; boostFee: number; boostHours: number }) {
  const { user, env, signIn, api, pay, share, requirePiBrowser } = usePi();
  const [view, setView] = useState(initial);
  const [choice, setChoice] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [justVoted, setJustVoted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [payPhase, setPayPhase] = useState<PayPhase | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const groupId = useId();

  const refresh = useCallback(async () => {
    try {
      setView(await api<PollView>(`/api/polls/${initial.id}`));
    } catch {
      /* keep the server-rendered view */
    }
  }, [api, initial.id]);

  // Once we know who is looking, fetch their view: their vote, and results if unsealed.
  useEffect(() => {
    if (!user) return;
    let alive = true;
    api<PollView>(`/api/polls/${initial.id}`)
      .then((v) => alive && setView(v))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user, api, initial.id]);

  const castVote = async () => {
    setError(null);
    if (env === "web") return requirePiBrowser("Vote on this poll");
    if (choice === null) return;
    let me = user;
    if (!me) me = await signIn();
    if (!me) return;
    setSending(true);
    try {
      const v = await api<PollView>(`/api/polls/${view.id}/vote`, { method: "POST", body: JSON.stringify({ optionId: choice }) });
      setView(v);
      setJustVoted(true);
      setAnnounce("Your vote was counted. Results are now unsealed for you.");
      requestAnimationFrame(() => resultsRef.current?.focus());
    } catch (err) {
      if (err instanceof ApiError && err.code === "already_voted") await refresh();
      setError(err instanceof Error ? err.message : "Your vote didn't go through.");
    } finally {
      setSending(false);
    }
  };

  const runPayment = async (path: string, done: string) => {
    setError(null);
    if (env === "web") return requirePiBrowser("Pay with Pi");
    if (!user && !(await signIn())) return;
    try {
      const intent = await api<{ amount: number; memo: string; metadata: Record<string, unknown> }>(path, { method: "POST" });
      await pay(intent, setPayPhase);
      setAnnounce(done);
      await refresh();
    } catch (err) {
      setError(err instanceof PayError || err instanceof ApiError ? err.message : "The payment didn't go through.");
    } finally {
      setPayPhase(null);
    }
  };

  const onShare = async () => {
    const url = `${appUrl()}/p/${view.id}`;
    const r = await share("Headcount poll", view.question, url);
    setShareNote(r === "copied" ? "Link copied" : r === "shared" ? null : "Couldn't share. Copy the address bar instead.");
    if (r !== "failed") void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "poll_shared", pollId: view.id }) });
    if (r === "copied") setTimeout(() => setShareNote(null), 2000);
  };

  const max = Math.max(0, ...view.options.map((o) => o.votes ?? 0));
  const canVote = view.isOpen && view.myVote === null && view.status === "live";
  const draft = view.status === "awaiting_payment";

  return (
    <article className="ballot" aria-labelledby="poll-q">
      <header className="ballot-head">
        <div className="ballot-meta ledger">
          <span className={`state-pill ${draft ? "is-draft" : view.isOpen ? "is-open" : "is-closed"}`}>
            {draft ? "Draft · not live" : view.isOpen ? "Open" : "Closed"}
          </span>
          {view.featured && <span className="state-pill is-featured">Featured</span>}
          {view.closesAt && (
            <span>
              <Countdown closesAt={view.closesAt} onClose={refresh} />
            </span>
          )}
        </div>
        <h1 id="poll-q" className="question">
          <UserText>{view.question}</UserText>
        </h1>
        {view.context && (
          <p className="poll-context">
            <UserText>{view.context}</UserText>
          </p>
        )}
        <p className="asked-by">
          Asked by <Handle name={view.creator} /> {view.visibility === "unlisted" && <span className="ledger muted">· unlisted</span>}
        </p>
      </header>

      {draft && view.isCreator && (
        <div className="notice">
          <p>
            <strong>This poll isn&rsquo;t live yet.</strong> It goes live, and the clock starts, once the posting fee is paid.
          </p>
          <button type="button" className="btn btn-accent" disabled={!!payPhase} onClick={() => runPayment(`/api/polls/${view.id}/pay`, "Your poll is live.")}>
            {payPhase ? PAY_COPY[payPhase] : "Finish posting"}
          </button>
        </div>
      )}

      {view.revealed ? (
        <section aria-labelledby="results-h" className="results">
          <h2 id="results-h" ref={resultsRef} tabIndex={-1} className="results-h">
            {view.isOpen ? "Results so far" : "Final results"}
            <span className="ledger muted"> · {view.totalVotes} {view.totalVotes === 1 ? "vote" : "votes"}</span>
          </h2>
          <ol className="result-list">
            {view.options.map((o, i) => {
              const n = o.votes ?? 0;
              const pct = view.totalVotes ? Math.round((n / view.totalVotes) * 100) : 0;
              const lead = n > 0 && n === max;
              const mine = view.myVote === o.id;
              return (
                <li key={o.id} className={`result${lead && !view.isOpen ? " is-winner" : ""}${mine ? " is-mine" : ""}`} style={{ "--i": i } as React.CSSProperties}>
                  <div className="result-row">
                    <span className="result-label">
                      <UserText>{o.label}</UserText>
                    </span>
                    <span className="ledger result-count">
                      {pct}% <span className="muted">· {n}</span>
                    </span>
                  </div>
                  <div className="bar" aria-hidden="true">
                    <span className="bar-fill" style={{ transform: `scaleX(${view.totalVotes ? n / view.totalVotes : 0})` }} />
                  </div>
                  <div className="result-tags">
                    {mine && <span className={`stamp${justVoted ? " is-fresh" : ""}`}>Your vote</span>}
                    {lead && !view.isOpen && <span className="stamp stamp-ink">Most votes</span>}
                  </div>
                </li>
              );
            })}
          </ol>
          {view.isOpen && (
            <p className="muted small">
              Others still see these results sealed until they vote. Final results are revealed to everyone at close
              {user ? ", and we’ll notify you in Pi Browser." : "."}
            </p>
          )}
        </section>
      ) : (
        <section aria-labelledby={groupId} className="vote">
          <fieldset className="options" disabled={!canVote || sending}>
            <legend id={groupId} className="sr-only">
              Choose one option
            </legend>
            {view.options.map((o) => (
              <label key={o.id} className={`option${choice === o.id ? " is-chosen" : ""}`}>
                <input type="radio" name="option" value={o.id} checked={choice === o.id} onChange={() => setChoice(o.id)} />
                <span className="option-box" aria-hidden="true" />
                <span className="option-label">
                  <UserText>{o.label}</UserText>
                </span>
              </label>
            ))}
          </fieldset>

          {view.status === "live" && (
            <div className="sealed">
              <Tally n={Math.min(view.totalVotes, 5)} />
              <p>
                <strong>Results are sealed</strong> until you vote{view.isOpen ? " or the poll closes" : ""}.{" "}
                <span className="ledger">
                  {view.totalVotes} {view.totalVotes === 1 ? "vote" : "votes"} so far
                </span>
              </p>
            </div>
          )}

          {canVote && (
            <HoldButton
              onConfirm={castVote}
              disabled={choice === null && env !== "web"}
              busy={sending}
              label={env === "web" ? "Vote in Pi Browser" : choice === null ? "Pick an option to vote" : "Hold to stamp your vote"}
              busyLabel="Counting your vote…"
              hint={env === "web" ? "One vote per Pi account. Opens instructions." : "One vote per Pi account. Votes can't be changed."}
            />
          )}
        </section>
      )}

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <footer className="ballot-foot">
        <button type="button" className="btn btn-quiet" onClick={onShare} disabled={draft}>
          Share poll
        </button>
        {shareNote && (
          <span className="ledger small" role="status">
            {shareNote}
          </span>
        )}
        {view.isCreator && view.isOpen && view.visibility === "public" && (
          <button
            type="button"
            className="btn btn-quiet"
            disabled={!!payPhase}
            onClick={() => runPayment(`/api/polls/${view.id}/boost`, `Your poll is featured for ${boostHours} hours.`)}
          >
            {payPhase ? PAY_COPY[payPhase] : view.featured ? `Extend feature · ${boostFee} π` : `Feature for ${boostHours} h · ${boostFee} π`}
          </button>
        )}
        {!view.isCreator && view.status === "live" && <ReportButton pollId={view.id} />}
      </footer>
      {!user && env !== "detecting" && (
        <p className="muted small">
          <Link href="/about">How Headcount keeps one vote per person →</Link>
        </p>
      )}
    </article>
  );
}

function ReportButton({ pollId }: { pollId: string }) {
  const { user, env, signIn, api, requirePiBrowser } = usePi();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const send = async (reason: string) => {
    if (env === "web") return requirePiBrowser("Report this poll");
    if (!user && !(await signIn())) return;
    try {
      await api(`/api/polls/${pollId}/report`, { method: "POST", body: JSON.stringify({ reason }) });
      setDone("Thanks. We'll review it.");
    } catch (err) {
      setDone(err instanceof Error ? err.message : "Couldn't send the report.");
    }
    setOpen(false);
  };
  if (done)
    return (
      <span className="small muted" role="status">
        {done}
      </span>
    );
  return open ? (
    <span className="report-menu" role="group" aria-label="Report reason">
      {(["spam", "abuse", "misleading", "other"] as const).map((r) => (
        <button key={r} type="button" className="chip" onClick={() => send(r)}>
          {r}
        </button>
      ))}
      <button type="button" className="chip chip-quiet" onClick={() => setOpen(false)}>
        cancel
      </button>
    </span>
  ) : (
    <button type="button" className="btn btn-link" onClick={() => setOpen(true)}>
      Report
    </button>
  );
}
