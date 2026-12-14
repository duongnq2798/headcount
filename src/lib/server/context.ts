import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "../db/schema";
import type { PiPlatform } from "../pi/types";

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

export interface Config {
  pollFeePi: number;
  boostFeePi: number;
  boostHours: number;
  reportHideThreshold: number;
  piNetwork: "Pi Network" | "Pi Testnet";
  appUrl: string;
}

/** Everything a service needs. Routes build it from env; tests build it by hand. */
export interface Ctx {
  db: DB;
  pi: PiPlatform;
  cfg: Config;
  now: () => Date;
}
