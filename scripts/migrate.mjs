// Applies SQL migrations in ./drizzle to DATABASE_URL. Run at deploy time.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

// On Vercel, only production builds migrate: preview builds share the database
// and must never change its schema ahead of production.
if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
  console.log(`Skipping migrations on ${process.env.VERCEL_ENV} build`);
  process.exit(0);
}
// Prefer a direct connection for DDL; poolers can interfere with migration transactions.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const client = postgres(url, { max: 1 });
await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
await client.end();
console.log("Migrations applied");
