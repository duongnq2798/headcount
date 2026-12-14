import { events } from "../db/schema";
import type { DB } from "./context";

export type EventName =
  | "sign_in"
  | "poll_view"
  | "vote_cast"
  | "poll_draft_created"
  | "poll_published"
  | "payment_approved"
  | "payment_completed"
  | "payment_cancelled"
  | "boost_completed"
  | "poll_shared"
  | "poll_reported";

/** First-party event log. Never throws: analytics must not break a user action. */
export async function track(db: DB, name: EventName, data: { uid?: string | null; pollId?: string | null; props?: Record<string, unknown> } = {}) {
  try {
    await db.insert(events).values({ name, uid: data.uid ?? null, pollId: data.pollId ?? null, props: data.props ?? null });
  } catch (err) {
    console.warn("[analytics] failed to record", name, err);
  }
}
