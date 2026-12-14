import "server-only";
import { env } from "../env";
import { getDb } from "../db";
import { getPi } from "../pi";
import type { Ctx } from "./context";
import { readSession, requireSession } from "./session";
import { forbidden } from "./errors";

export async function getCtx(): Promise<Ctx> {
  return {
    db: await getDb(),
    pi: getPi(),
    cfg: {
      pollFeePi: env.pollFeePi,
      boostFeePi: env.boostFeePi,
      boostHours: env.boostHours,
      reportHideThreshold: env.reportHideThreshold,
      piNetwork: env.piNetwork,
      appUrl: env.appUrl,
    },
    now: () => new Date(),
  };
}

export const session = (req: Request) => requireSession(req, env.sessionSecret);
export const optionalSession = (req: Request) => readSession(req, env.sessionSecret);

export async function adminSession(req: Request) {
  const s = await session(req);
  if (!env.adminUids.includes(s.uid)) throw forbidden();
  return s;
}
