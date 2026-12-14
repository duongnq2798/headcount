import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  primaryKey,
  index,
  uniqueIndex,
  serial,
  jsonb,
} from "drizzle-orm/pg-core";

/**
 * Data minimisation: we store the app-scoped Pi uid and the Pi username, and
 * nothing else about a person. No wallet address, email, phone or location.
 */
export const users = pgTable("users", {
  uid: text("uid").primaryKey(),
  username: text("username").notNull(),
  notificationsGranted: boolean("notifications_granted").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * A poll is created as `awaiting_payment` and only becomes `live` once the
 * posting fee is confirmed through the Pi Platform API. `removed` is set by
 * moderation. Open/closed is derived from `closesAt`, never stored.
 */
export const polls = pgTable(
  "polls",
  {
    id: text("id").primaryKey(),
    creatorUid: text("creator_uid")
      .notNull()
      .references(() => users.uid),
    question: text("question").notNull(),
    context: text("context"),
    visibility: text("visibility", { enum: ["public", "unlisted"] }).notNull().default("public"),
    status: text("status", { enum: ["awaiting_payment", "live", "removed"] })
      .notNull()
      .default("awaiting_payment"),
    durationHours: integer("duration_hours").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    opensAt: timestamp("opens_at", { withTimezone: true }),
    closesAt: timestamp("closes_at", { withTimezone: true }),
    boostedUntil: timestamp("boosted_until", { withTimezone: true }),
    hidden: boolean("hidden").notNull().default(false),
    reportCount: integer("report_count").notNull().default(0),
    closeNotifiedAt: timestamp("close_notified_at", { withTimezone: true }),
  },
  (t) => [
    index("polls_feed_idx").on(t.status, t.visibility, t.hidden, t.closesAt),
    index("polls_creator_idx").on(t.creatorUid),
  ],
);

export const pollOptions = pgTable(
  "poll_options",
  {
    id: serial("id").primaryKey(),
    pollId: text("poll_id")
      .notNull()
      .references(() => polls.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    label: text("label").notNull(),
  },
  (t) => [uniqueIndex("poll_options_pos_idx").on(t.pollId, t.position)],
);

/** One row per (poll, Pi account). The primary key is what makes it one vote per account. */
export const votes = pgTable(
  "votes",
  {
    pollId: text("poll_id")
      .notNull()
      .references(() => polls.id, { onDelete: "cascade" }),
    uid: text("uid")
      .notNull()
      .references(() => users.uid),
    optionId: integer("option_id")
      .notNull()
      .references(() => pollOptions.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.pollId, t.uid] }), index("votes_option_idx").on(t.optionId), index("votes_uid_idx").on(t.uid)],
);

/**
 * Our record of what a payment is *for*. The client only ever sends back the
 * intent id inside Pi payment metadata; price, purpose and owner come from here.
 */
export const paymentIntents = pgTable(
  "payment_intents",
  {
    id: text("id").primaryKey(),
    uid: text("uid")
      .notNull()
      .references(() => users.uid),
    kind: text("kind", { enum: ["poll_fee", "boost"] }).notNull(),
    pollId: text("poll_id")
      .notNull()
      .references(() => polls.id),
    amount: numeric("amount", { precision: 18, scale: 7 }).notNull(),
    status: text("status", { enum: ["open", "approved", "completed", "cancelled", "failed"] })
      .notNull()
      .default("open"),
    piPaymentId: text("pi_payment_id"),
    txid: text("txid"),
    network: text("network"),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("payment_intents_pi_payment_idx").on(t.piPaymentId),
    index("payment_intents_uid_idx").on(t.uid),
    index("payment_intents_status_idx").on(t.status),
  ],
);

export const reports = pgTable(
  "reports",
  {
    pollId: text("poll_id")
      .notNull()
      .references(() => polls.id, { onDelete: "cascade" }),
    uid: text("uid")
      .notNull()
      .references(() => users.uid),
    reason: text("reason", { enum: ["spam", "abuse", "misleading", "other"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.pollId, t.uid] })],
);

/**
 * First-party product analytics. No third-party trackers, no IP addresses,
 * no user agents. `uid` lets us count distinct active accounts and retention.
 */
export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    uid: text("uid"),
    pollId: text("poll_id"),
    props: jsonb("props"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_name_time_idx").on(t.name, t.createdAt), index("events_uid_time_idx").on(t.uid, t.createdAt)],
);

export type Poll = typeof polls.$inferSelect;
export type PollOption = typeof pollOptions.$inferSelect;
export type PaymentIntent = typeof paymentIntents.$inferSelect;
