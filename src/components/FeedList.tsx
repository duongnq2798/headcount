import Link from "next/link";
import type { FeedItem } from "@/lib/server/polls";
import { Countdown } from "./Countdown";
import { Handle, UserText } from "./UserText";
import { Tally } from "./Tally";

export function FeedList({ items, emptyTitle, emptyBody, emptyAction }: { items: FeedItem[]; emptyTitle: string; emptyBody: string; emptyAction?: { href: string; label: string } }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <Tally n={0} />
        <h3 className="title">{emptyTitle}</h3>
        <p>{emptyBody}</p>
        {emptyAction && (
          <Link href={emptyAction.href} className="btn btn-ink">
            {emptyAction.label}
          </Link>
        )}
      </div>
    );
  }
  return (
    <ul className="feed">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/p/${p.id}`} className={`slip${p.featured ? " is-featured" : ""}`}>
            {p.featured && <span className="stamp stamp-sm slip-tag">Featured</span>}
            <span className="slip-q">
              <UserText>{p.question}</UserText>
            </span>
            {p.leader ? (
              <span className="slip-leader">
                <span className="stamp stamp-ink stamp-sm">{p.leader.tie ? "Tie" : "Top"}</span> <UserText>{p.leader.label}</UserText>
              </span>
            ) : null}
            <span className="slip-meta ledger">
              <span className="slip-count">
                <Tally n={Math.min(p.totalVotes, 5)} />
                {p.totalVotes} {p.totalVotes === 1 ? "vote" : "votes"}
              </span>
              <span>{p.isOpen ? <Countdown closesAt={p.closesAt} /> : "closed"}</span>
              <Handle name={p.creator} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
