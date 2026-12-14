import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/lib/db/schema";
import { MockPiPlatform } from "@/lib/pi/mock";
import type { Ctx, DB } from "@/lib/server/context";
import { upsertUser } from "@/lib/server/polls";

export async function makeCtx(overrides: Partial<Ctx["cfg"]> = {}) {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(__dirname, "..", "drizzle") });
  const pi = new MockPiPlatform();
  let clock = new Date("2026-12-20T10:00:00Z");
  const ctx: Ctx = {
    db: db as unknown as DB,
    pi,
    cfg: { pollFeePi: 0.5, boostFeePi: 2, boostHours: 24, reportHideThreshold: 3, piNetwork: "Pi Testnet", appUrl: "http://localhost:3000", ...overrides },
    now: () => clock,
  };
  const advance = (ms: number) => {
    clock = new Date(clock.getTime() + ms);
  };
  await upsertUser(ctx, { uid: "alice", username: "alice", notificationsGranted: true });
  await upsertUser(ctx, { uid: "bob", username: "bob", notificationsGranted: true });
  await upsertUser(ctx, { uid: "carol", username: "carol", notificationsGranted: false });
  return { ctx, pi, advance, close: () => client.close() };
}

export const sampleDraft = {
  question: "Where should our next Pi meetup be held?",
  context: "Saturday afternoon, District 1",
  options: ["Coffee shop", "Co-working space", "Park"],
  durationHours: 24,
  visibility: "public" as const,
};
