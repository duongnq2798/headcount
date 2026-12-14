// Applies SQL migrations in ./drizzle to DATABASE_URL. Run at deploy time.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

// On Vercel, production and preview builds each migrate their own database:
// the Neon integration connects headcount-db to Production only and
// headcount-preview-db to Preview only, so a preview can never touch live data.
console.log(`Migrating ${process.env.VERCEL_ENV ?? "local"} database`);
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
