"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, PayError, usePi, type PayPhase } from "./PiProvider";
import { UserText } from "./UserText";

const DURATIONS = [
  { h: 1, label: "1 hour" },
  { h: 6, label: "6 hours" },
  { h: 24, label: "1 day" },
  { h: 72, label: "3 days" },
  { h: 168, label: "1 week" },
];

const PHASE: Record<PayPhase, string> = {
  wallet: "Confirm the fee in your Pi wallet…",
  approving: "Checking the payment…",
  signing: "Waiting for your signature…",
  completing: "Recording on Pi Network…",
};

export function CreatePoll({ fee }: { fee: number }) {
  const { user, env, signIn, api, pay, requirePiBrowser } = usePi();
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState(24);
  const [visibility, setVisibility] = useState<"public" | "unlisted">("public");
  const [phase, setPhase] = useState<"idle" | "saving" | PayPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);

  const filled = options.map((o) => o.trim()).filter(Boolean);
  const dupes = new Set(filled.map((o) => o.toLowerCase())).size !== filled.length;
  const problems = [
    question.trim().length < 8 && "Write a question of at least 8 characters.",
    filled.length < 2 && "Add at least two options.",
    dupes && "Options must be different from each other.",
  ].filter(Boolean) as string[];
  const busy = phase !== "idle";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (problems.length) return setError(problems[0]);
    if (env === "web") return requirePiBrowser("Ask a question");
    let me = user;
    if (!me) me = await signIn();
    if (!me) return;
    setPhase("saving");
    try {
      const res = await api<{ pollId: string; intent: { amount: number; memo: string; metadata: Record<string, unknown> } | null }>("/api/polls", {
        method: "POST",
        body: JSON.stringify({ question, context, options: filled, durationHours: duration, visibility }),
      });
      setDraftId(res.pollId);
      if (res.intent) await pay(res.intent, setPhase);
      router.push(`/p/${res.pollId}?new=1`);
    } catch (err) {
      setPhase("idle");
      if (err instanceof PayError && err.kind === "cancelled") {
        setError("Payment cancelled, so your poll isn't live. Your draft is saved in your profile; you can finish posting any time.");
      } else {
        setError(err instanceof PayError || err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="create-grid">
      <form className="create-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="q">Your question</label>
          <textarea
            id="q"
            rows={2}
            maxLength={140}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Which day suits everyone for the next meetup?"
            aria-describedby="q-count"
            disabled={busy}
          />
          <span id="q-count" className="ledger counter">
            {question.trim().length}/140
          </span>
        </div>

        <div className="field">
          <label htmlFor="ctx">
            Context <span className="muted">(optional)</span>
          </label>
          <textarea id="ctx" rows={2} maxLength={280} value={context} onChange={(e) => setContext(e.target.value)} placeholder="Anything voters should know." disabled={busy} />
        </div>

        <fieldset className="field" disabled={busy}>
          <legend>Options</legend>
          <ol className="option-inputs">
            {options.map((o, i) => (
              <li key={i}>
                <span className="ledger opt-num" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <input
                  id={`opt-${i}`}
                  aria-label={`Option ${String.fromCharCode(65 + i)}`}
                  maxLength={60}
                  value={o}
                  onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
                />
                {options.length > 2 && (
                  <button type="button" className="btn btn-link" onClick={() => setOptions(options.filter((_, j) => j !== i))} aria-label={`Remove option ${String.fromCharCode(65 + i)}`}>
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ol>
          {options.length < 6 && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                const next = options.length;
                setOptions([...options, ""]);
                requestAnimationFrame(() => document.getElementById(`opt-${next}`)?.focus());
              }}
            >
              Add an option
            </button>
          )}
        </fieldset>

        <fieldset className="field" disabled={busy}>
          <legend>Voting stays open for</legend>
          <div className="chips" role="radiogroup">
            {DURATIONS.map((d) => (
              <label key={d.h} className={`chip${duration === d.h ? " is-on" : ""}`}>
                <input type="radio" name="duration" className="sr-only" checked={duration === d.h} onChange={() => setDuration(d.h)} />
                {d.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field" disabled={busy}>
          <legend>Who can find it</legend>
          <div className="chips">
            <label className={`chip${visibility === "public" ? " is-on" : ""}`}>
              <input type="radio" name="vis" className="sr-only" checked={visibility === "public"} onChange={() => setVisibility("public")} />
              Everyone (listed)
            </label>
            <label className={`chip${visibility === "unlisted" ? " is-on" : ""}`}>
              <input type="radio" name="vis" className="sr-only" checked={visibility === "unlisted"} onChange={() => setVisibility("unlisted")} />
              Only people with the link
            </label>
          </div>
        </fieldset>

        <div className="submit-block">
          <p className="cost-line">
            Posting costs <strong className="ledger">{fee} π</strong>. The small fee keeps the feed free of spam. Voting is
            always free. Questions can&rsquo;t be edited once live.
          </p>
          <button type="submit" className="btn btn-accent btn-wide" disabled={busy} aria-describedby="submit-status">
            {phase === "idle" ? (fee > 0 ? `Post poll · ${fee} π` : "Post poll") : phase === "saving" ? "Saving your poll…" : PHASE[phase]}
          </button>
          <p id="submit-status" className="sr-only" aria-live="polite">
            {phase === "idle" ? "" : phase === "saving" ? "Saving your poll" : PHASE[phase]}
          </p>
          {error && (
            <p className="error" role="alert">
              {error} {draftId && <a href="/me">Go to your drafts</a>}
            </p>
          )}
        </div>
      </form>

      <aside className="preview" aria-label="Preview">
        <p className="eyebrow">Preview</p>
        <div className="slip slip-preview">
          <p className="question-sm">{question.trim() ? <UserText>{question}</UserText> : <span className="muted">Your question appears here</span>}</p>
          <ul className="preview-opts">
            {options.map((o, i) => (
              <li key={i}>
                <span className="option-box" aria-hidden="true" />
                {o.trim() ? <UserText>{o}</UserText> : <span className="muted">Option {String.fromCharCode(65 + i)}</span>}
              </li>
            ))}
          </ul>
          <p className="ledger muted small">
            {DURATIONS.find((d) => d.h === duration)?.label} · {visibility === "public" ? "listed" : "unlisted"} · results sealed until each person votes
          </p>
        </div>
      </aside>
    </div>
  );
}
