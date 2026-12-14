import "server-only";

/**
 * Server configuration. Every value is read once and validated here so that a
 * misconfigured deployment fails loudly at start-up instead of mid-payment.
 */
function num(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a non-negative number`);
  return value;
}

const isProd = process.env.NODE_ENV === "production";
const piMock = process.env.NEXT_PUBLIC_PI_MOCK === "1";

if (isProd && piMock) {
  // The mock Pi SDK exists only so the app can be exercised on localhost without
  // Pi Browser. It must never run in a production build.
  throw new Error("NEXT_PUBLIC_PI_MOCK=1 is not allowed in production builds");
}

const sessionSecret = process.env.SESSION_SECRET ?? (isProd ? "" : "dev-only-session-secret-change-me-0123456789");
if (sessionSecret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");

if (isProd && !piMock && !process.env.PI_API_KEY) {
  // Reading, sign-in and voting work without it; payments and notifications
  // fail with a clear 502 until it is set. The Developer Portal only issues the
  // key after the app's URL exists, so the site must be able to start first.
  console.warn("[env] PI_API_KEY is not set: payments and notifications are disabled");
}

export const env = {
  isProd,
  piMock,
  piApiKey: process.env.PI_API_KEY ?? "",
  piApiBase: process.env.PI_API_BASE ?? "https://api.minepi.com/v2",
  /** "Pi Network" on Mainnet, "Pi Testnet" on Testnet. Payments on any other network are rejected. */
  piNetwork: (process.env.PI_NETWORK ?? (isProd ? "Pi Network" : "Pi Testnet")) as "Pi Network" | "Pi Testnet",
  piValidationKey: process.env.PI_VALIDATION_KEY ?? "",
  sessionSecret,
  databaseUrl: process.env.DATABASE_URL ?? "",
  pgliteDir: process.env.PGLITE_DIR ?? ".data/pglite",
  appUrl: (
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  pollFeePi: num("POLL_FEE_PI", 0.5),
  boostFeePi: num("BOOST_FEE_PI", 2),
  boostHours: num("BOOST_HOURS", 24),
  reportHideThreshold: num("REPORT_HIDE_THRESHOLD", 3),
  adminUids: (process.env.ADMIN_UIDS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  cronSecret: process.env.CRON_SECRET ?? "",
} as const;
