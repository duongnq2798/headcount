"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PollView } from "@/lib/server/polls";
import { usePi } from "./PiProvider";
import { PollBallot } from "./PollBallot";

/** A poll the public can't see: either the viewer's own unpaid draft, or it doesn't exist. */
export function DraftLoader({ id, boostFee, boostHours }: { id: string; boostFee: number; boostHours: number }) {
  const { user, env, api } = usePi();
  const [loaded, setLoaded] = useState<PollView | null | "missing">(null);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    api<PollView>(`/api/polls/${id}`)
      .then((v) => alive && setLoaded(v))
      .catch(() => alive && setLoaded("missing"));
    return () => {
      alive = false;
    };
  }, [user, api, id]);
  const view = env === "detecting" ? null : !user ? "missing" : loaded;
  if (view === null) return <div className="skeleton" aria-hidden="true" />;
  if (view === "missing")
    return (
      <div className="empty">
        <h1 className="title">This poll isn&rsquo;t available</h1>
        <p>It may have been removed, or the link is wrong.{!user && " If it's your unpaid draft, sign in to see it."}</p>
        <Link href="/" className="btn btn-ink">
          See open polls
        </Link>
      </div>
    );
  return <PollBallot initial={view} boostFee={boostFee} boostHours={boostHours} />;
}
