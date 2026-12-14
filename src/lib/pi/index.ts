import "server-only";
import { env } from "../env";
import { HttpPiPlatform } from "./platform";
import { MockPiPlatform } from "./mock";
import type { PiPlatform } from "./types";

const g = globalThis as unknown as { __headcountPi?: PiPlatform };

export function getPi(): PiPlatform {
  if (!g.__headcountPi) {
    g.__headcountPi = env.piMock ? new MockPiPlatform() : new HttpPiPlatform(env.piApiKey, env.piApiBase);
  }
  return g.__headcountPi;
}

/** Dev-only accessor for the mock (used by the mock wallet route). */
export function getMockPi(): MockPiPlatform | null {
  if (!env.piMock) return null;
  // Duck-typed: dev hot reloads create a new class identity, so instanceof is unreliable.
  const pi = getPi() as Partial<MockPiPlatform>;
  return typeof pi.createUserPayment === "function" ? (pi as MockPiPlatform) : null;
}

export * from "./types";
