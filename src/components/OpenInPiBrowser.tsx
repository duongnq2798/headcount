"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { appUrl } from "@/lib/client/config";

/**
 * Shown when someone outside Pi Browser (for example a PiNet visitor) tries to
 * vote, ask or sign in. We explain why instead of failing silently, and never
 * call Pi.authenticate here, which would end their PiNet session.
 */
export function OpenInPiBrowser({ reason, onClose }: { reason: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);
  // Built only while the sheet is open (client-side), so the server render and
  // hydration never disagree about the origin.
  const link = reason ? `${appUrl()}${pathname}` : "";

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (reason && !d.open) d.showModal();
    if (!reason && d.open) d.close();
  }, [reason]);

  return (
    <dialog ref={ref} className="sheet" onClose={onClose} aria-labelledby="pib-title">
      <div className="sheet-body">
        <p className="eyebrow">Pi Browser needed</p>
        <h2 id="pib-title" className="title">{reason}</h2>
        <p>
          Headcount gives every Pi account exactly one vote, so voting and asking happen where your Pi account lives: in
          Pi Browser. Reading polls and results works anywhere.
        </p>
        <ol className="steps">
          <li>Install Pi Browser from your phone&rsquo;s app store and sign in with your Pi account.</li>
          <li>Open this exact link in Pi Browser:</li>
        </ol>
        <div className="copy-row">
          <code className="ledger link-box">{link}</code>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {
                /* clipboard blocked: the link is visible to copy by hand */
              }
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <form method="dialog" className="sheet-actions">
          <button className="btn btn-ink" value="close">
            Keep reading
          </button>
        </form>
      </div>
    </dialog>
  );
}
