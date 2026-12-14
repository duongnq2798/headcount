import "server-only";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { env } from "../env";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * Production uses a real Postgres (DATABASE_URL) and runs migrations with
 * `npm run db:migrate` at deploy time. Local development without DATABASE_URL
 * uses PGlite — the same Postgres engine compiled to WASM, persisted on disk —
 * and migrates itself on first use.
 */
async function connect(): Promise<DB> {
  if (env.databaseUrl) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const client = postgres(env.databaseUrl, { max: env.isProd ? 5 : 2, prepare: false });
    return drizzle(client, { schema }) as unknown as DB;
  }
  if (env.isProd && process.env.PGLITE_IN_PRODUCTION !== "1") {
    throw new Error("DATABASE_URL is required in production (or PGLITE_IN_PRODUCTION=1 for a single-instance self-host)");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(path.dirname(path.resolve(env.pgliteDir)), { recursive: true });
  const client = new PGlite(env.pgliteDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return db as unknown as DB;
}

const globalForDb = globalThis as unknown as { __headcountDb?: Promise<DB> };

export function getDb(): Promise<DB> {
  // Cached on globalThis so dev hot-reloads don't open a new database each time.
  if (!globalForDb.__headcountDb) {
    globalForDb.__headcountDb = connect().catch((err) => {
      globalForDb.__headcountDb = undefined;
      throw err;
    });
  }
  return globalForDb.__headcountDb;
}

export { schema };
