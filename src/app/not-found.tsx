import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h1 className="title">Nothing to count here</h1>
      <p>This page doesn&rsquo;t exist.</p>
      <Link href="/" className="btn btn-ink">
        See open polls
      </Link>
    </div>
  );
}
