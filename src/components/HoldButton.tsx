"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const HOLD_MS = 600;

/**
 * The signature action: press and hold to stamp a ballot. A vote is final, so
 * the hold guards against accidental taps. Keyboard: Enter confirms at once,
 * holding Space works like a press. A click from assistive tech (detail === 0)
 * confirms. A timer decides completion, never the animation.
 */
export function HoldButton({
  onConfirm,
  disabled,
  busy,
  label,
  busyLabel,
  hint,
}: {
  onConfirm: () => void;
  disabled?: boolean;
  busy?: boolean;
  label: string;
  busyLabel: string;
  hint?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [shake, setShake] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clear, []);

  const start = useCallback(() => {
    if (disabled || busy) return;
    fired.current = false;
    setHolding(true);
    clear();
    timer.current = setTimeout(() => {
      fired.current = true;
      setHolding(false);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
      onConfirm();
    }, HOLD_MS);
  }, [disabled, busy, onConfirm]);

  const end = useCallback(() => {
    if (!timer.current) return;
    clear();
    setHolding(false);
    if (!fired.current) {
      setShake(true);
      setTimeout(() => setShake(false), 320);
    }
  }, []);

  return (
    <div className="hold-wrap">
      <button
        type="button"
        className={`hold-btn${holding ? " is-holding" : ""}${shake ? " is-shake" : ""}${busy ? " is-busy" : ""}`}
        disabled={disabled}
        aria-disabled={busy || undefined}
        aria-describedby={hint ? "hold-hint" : undefined}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.repeat) {
            e.preventDefault();
            if (!disabled && !busy) onConfirm();
          } else if (e.key === " " && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " ") end();
        }}
        onClick={(e) => {
          if (e.detail === 0 && !disabled && !busy) onConfirm();
        }}
      >
        <span className="hold-fill" aria-hidden="true" />
        <span className="hold-label">{busy ? busyLabel : label}</span>
      </button>
      {hint && (
        <p id="hold-hint" className="hold-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
