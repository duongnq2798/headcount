import Link from "next/link";
import { getCtx } from "@/lib/server/deps";
import { listFeed } from "@/lib/server/polls";
import { FeedList } from "@/components/FeedList";
import { Tally } from "@/components/Tally";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "results" ? "results" : "open";
  const ctx = await getCtx();
  const { featured, items } = await listFeed(ctx, tab);

  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <h1 id="hero-h" className="display">
          Ask a question.
          <br />
          Count <em className="accent-word">real people.</em>
        </h1>
        <p className="lead">
          On Headcount every Pi account gets exactly one vote: no bots, no sock puppets, no stuffing the box. Results stay
          sealed until you vote, so nobody just follows the crowd.
        </p>
        <div className="cta-row">
          <Link href="/new" className="btn btn-accent">
            Ask a question
          </Link>
          <a href="#polls" className="btn btn-quiet">
            Vote on open polls
          </a>
        </div>
        <p className="cost-line ledger">Voting is free · posting a poll costs {env.pollFeePi} π</p>
        <ol className="how" aria-label="How it works">
          <li>
            <Tally n={1} />
            <span>
              <strong>Ask.</strong> Up to six options, open from an hour to a week.
            </span>
          </li>
          <li>
            <Tally n={3} />
            <span>
              <strong>Share.</strong> Anyone can read the poll in any browser; Pioneers vote in Pi Browser.
            </span>
          </li>
          <li>
            <Tally n={5} />
            <span>
              <strong>Reveal.</strong> When it closes, everyone who took part is told the result.
            </span>
          </li>
        </ol>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured-h" className="section">
          <h2 id="featured-h" className="h2">
            Featured
          </h2>
          <FeedList items={featured} emptyTitle="" emptyBody="" />
        </section>
      )}

      <section id="polls" aria-labelledby="polls-h" className="section">
        <div className="section-head">
          <h2 id="polls-h" className="h2">
            {tab === "open" ? "Open polls" : "Results"}
          </h2>
          <nav className="tabs" aria-label="Poll lists">
            <Link href="/?tab=open#polls" aria-current={tab === "open" ? "page" : undefined}>
              Open
            </Link>
            <Link href="/?tab=results#polls" aria-current={tab === "results" ? "page" : undefined}>
              Results
            </Link>
          </nav>
        </div>
        {tab === "open" ? (
          <FeedList items={items} emptyTitle="No open polls right now" emptyBody="Be the first to ask the community something." emptyAction={{ href: "/new", label: "Ask a question" }} />
        ) : (
          <FeedList items={items} emptyTitle="No results yet" emptyBody="Closed polls and their final counts will appear here." />
        )}
      </section>
    </>
  );
}
