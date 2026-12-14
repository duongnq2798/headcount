"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePi } from "./PiProvider";
import { Tally } from "./Tally";
import { cleanUserText } from "./UserText";

export function Header() {
  const { user, signIn, signingIn, env } = usePi();
  const path = usePathname();
  const is = (p: string) => (p === "/" ? path === "/" : path.startsWith(p));
  return (
    <header className="site-header">
      <div className="frame header-row">
        <Link href="/" className="wordmark" aria-label="Headcount home">
          <Tally n={5} />
          <span>Headcount</span>
        </Link>
        <nav aria-label="Main" className="nav">
          <Link href="/" aria-current={is("/") ? "page" : undefined}>
            Polls
          </Link>
          <Link href="/new" aria-current={is("/new") ? "page" : undefined}>
            Ask
          </Link>
          {user ? (
            <Link href="/me" className="nav-me" aria-current={is("/me") ? "page" : undefined}>
              <span className="ledger">@{cleanUserText(user.username, 20)}</span>
            </Link>
          ) : (
            <button type="button" className="btn btn-small btn-ink" onClick={() => void signIn()} disabled={signingIn || env === "detecting"}>
              {signingIn ? "Signing in…" : "Sign in"}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
