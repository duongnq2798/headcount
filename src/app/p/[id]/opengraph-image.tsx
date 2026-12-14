import { ImageResponse } from "next/og";
import { getCtx } from "@/lib/server/deps";
import { getPollView } from "@/lib/server/polls";
import { cleanUserText } from "@/components/UserText";

export const alt = "A Headcount poll";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The card people see when a poll link is shared on Telegram, X or Facebook.
 * Open polls never leak per-option counts: the card shows the question, the
 * options and the total only, matching what a visitor sees on the page.
 */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const poll = await getPollView(await getCtx(), (await params).id, null);
  const question = poll ? cleanUserText(poll.question, 140) : "Polls where every vote is a real person";
  const options = poll ? poll.options.slice(0, 4).map((o) => cleanUserText(o.label, 60)) : [];
  const footer = poll
    ? poll.isOpen
      ? `${poll.totalVotes} ${poll.totalVotes === 1 ? "vote" : "votes"} so far · results sealed until you vote`
      : `Closed · ${poll.totalVotes} ${poll.totalVotes === 1 ? "vote" : "votes"} counted`
    : "One Pi account, one vote";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#F3F0E8", color: "#141311", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 800 }}>
          <div style={{ display: "flex", gap: 7 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 6, height: 34, background: "#141311", borderRadius: 3 }} />
            ))}
          </div>
          Headcount
        </div>
        <div style={{ display: "flex", fontSize: question.length > 80 ? 54 : 66, fontWeight: 800, lineHeight: 1.08, marginTop: 40, letterSpacing: -1 }}>{question}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 36 }}>
          {options.map((o) => (
            <div key={o} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, fontWeight: 600 }}>
              <div style={{ width: 28, height: 28, border: "3px solid #141311", borderRadius: 4 }} />
              {o}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: "auto", fontSize: 26, color: "#B3301A", fontWeight: 700 }}>{footer}</div>
      </div>
    ),
    size,
  );
}
