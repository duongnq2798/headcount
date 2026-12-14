"use client";

import { useEffect, useState } from "react";

export function formatLeft(ms: number) {
  if (ms <= 0) return "closed";
  const m = Math.floor(ms / 60_000);
  if (m < 1) return "under a minute left";
  if (m < 60) return `${m} min left`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ${m % 60 ? `${m % 60} min ` : ""}left`;
  return `${Math.floor(h / 24)} days left`;
}

/**
 * Server-renders the absolute UTC time (stable, no hydration mismatch), then
 * switches to a live relative countdown in the reader's own clock.
 */
export function Countdown({ closesAt, onClose }: { closesAt: string; onClose?: () => void }) {
  const end = new Date(closesAt).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = requestAnimationFrame(tick);
    const t = setInterval(tick, 30_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (now === null) return;
    const left = end - Date.now();
    if (left <= 0) return;
    const t = setTimeout(() => {
      setNow(Date.now());
      onClose?.();
    }, Math.min(left + 500, 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [end, now, onClose]);

  const iso = new Date(end).toISOString();
  return (
    <time dateTime={iso} title={new Date(end).toUTCString()} suppressHydrationWarning>
      {now === null ? `closes ${iso.slice(0, 16).replace("T", " ")} UTC` : end > now ? formatLeft(end - now) : "closed"}
    </time>
  );
}
