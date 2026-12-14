"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { PiSdk } from "@/lib/client/pi-types";
import { createMockSdk } from "@/lib/client/mock-sdk";
import { OpenInPiBrowser } from "./OpenInPiBrowser";

/**
 * Where the app is running decides what it may do:
 *  - "pi"   : Pi Browser (or the Pi sandbox). Sign-in and payments available.
 *  - "web"  : any other browser, including PiNet visitors. Everything is
 *             readable; we never call Pi.authenticate here, because that would
 *             end the PiNet session. Actions explain how to open Pi Browser.
 *  - "mock" : local development with the mock SDK.
 */
export type PiEnv = "detecting" | "pi" | "web" | "mock";

export interface User {
  uid: string;
  username: string;
  isAdmin: boolean;
}

export type PayPhase = "wallet" | "approving" | "signing" | "completing";
export interface PayIntent {
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
}
export class PayError extends Error {
  constructor(
    readonly kind: "cancelled" | "failed",
    message: string,
  ) {
    super(message);
  }
}

interface PiCtx {
  env: PiEnv;
  user: User | null;
  signingIn: boolean;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => void;
  api: <T>(path: string, init?: RequestInit) => Promise<T>;
  pay: (intent: PayIntent, onPhase?: (p: PayPhase) => void) => Promise<{ pollId: string }>;
  share: (title: string, text: string, url: string) => Promise<"shared" | "copied" | "failed">;
  /** Shows the "open in Pi Browser" sheet; used when a web visitor tries an action. */
  requirePiBrowser: (reason: string) => void;
}

const Ctx = createContext<PiCtx | null>(null);
export const usePi = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePi outside PiProvider");
  return c;
};

const TOKEN_KEY = "hc_session";
const SIGNED_IN_FLAG = "hc_signed_in";
const SDK_SRC = "https://sdk.minepi.com/pi-sdk.js";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function loadSdk(): Promise<PiSdk> {
  return new Promise((resolve, reject) => {
    if (window.Pi) return resolve(window.Pi);
    const s = document.createElement("script");
    s.src = SDK_SRC;
    s.async = true;
    s.onload = () => (window.Pi ? resolve(window.Pi) : reject(new Error("Pi SDK missing")));
    s.onerror = () => reject(new Error("Couldn't load the Pi SDK"));
    document.head.appendChild(s);
  });
}

const noopSubscribe = () => () => {};

function detectEnv(): PiEnv {
  if (process.env.NEXT_PUBLIC_PI_MOCK === "1") return "mock";
  if (process.env.NEXT_PUBLIC_PI_SANDBOX === "1") return "pi";
  return /PiBrowser/i.test(navigator.userAgent) ? "pi" : "web";
}

export function PiProvider({ children }: { children: React.ReactNode }) {
  // The environment never changes after load; read it without an effect.
  const env = useSyncExternalStore<PiEnv>(
    noopSubscribe,
    detectEnv,
    () => "detecting",
  );
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const sdkRef = useRef<Promise<PiSdk> | null>(null);

  const api = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    if (tokenRef.current) headers.set("Authorization", `Bearer ${tokenRef.current}`);
    const res = await fetch(path, { ...init, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) {
        tokenRef.current = null;
        sessionStorage.removeItem(TOKEN_KEY);
        setUser(null);
      }
      throw new ApiError(res.status, data.error ?? "error", data.message ?? "Something went wrong.");
    }
    return data as T;
  }, []);

  const sdk = useCallback((): Promise<PiSdk> => {
    if (!sdkRef.current) {
      sdkRef.current = (async () => {
        const instance = detectEnv() === "mock" ? createMockSdk(() => tokenRef.current) : await loadSdk();
        await instance.init({ version: "2.0", sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === "1" });
        return instance;
      })().catch((err) => {
        sdkRef.current = null;
        throw err;
      });
    }
    return sdkRef.current;
  }, []);

  const onIncompletePayment = useCallback((p: { identifier: string }) => {
    // Pi asks us to finish a payment left open last time. The server decides
    // what to do from Pi's own record of it.
    fetch("/api/payments/incomplete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: p.identifier }),
    }).catch(() => {});
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    const e = detectEnv();
    if (e === "web") {
      setSheet("Sign in with your Pi account");
      return null;
    }
    setSigningIn(true);
    setAuthError(null);
    try {
      const pi = await sdk();
      let auth;
      try {
        auth = await pi.authenticate(["username", "payments", "in_app_notifications"], onIncompletePayment);
      } catch {
        // Older Pi Browsers may not know the notifications scope; sign in without it.
        auth = await pi.authenticate(["username", "payments"], onIncompletePayment);
      }
      const res = await fetch("/api/auth/pi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: auth.accessToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Sign-in failed");
      tokenRef.current = data.token;
      sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token: data.token, user: data.user, expiresAt: data.expiresAt }));
      localStorage.setItem(SIGNED_IN_FLAG, "1");
      setUser(data.user);
      return data.user as User;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in was cancelled.");
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [sdk, onIncompletePayment]);

  const signOut = useCallback(() => {
    tokenRef.current = null;
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SIGNED_IN_FLAG);
    setUser(null);
  }, []);

  useEffect(() => {
    if (detectEnv() === "web") return;
    let alive = true;
    void (async () => {
      await Promise.resolve();
      if (!alive) return;
      const saved = sessionStorage.getItem(TOKEN_KEY);
      if (saved) {
        try {
          const s = JSON.parse(saved);
          if (s.expiresAt * 1000 > Date.now() + 60_000) {
            tokenRef.current = s.token;
            setUser(s.user);
          }
        } catch {
          /* ignore */
        }
      }
      // Returning users in Pi Browser are re-authenticated quietly. This also runs
      // Pi's incomplete-payment check, which the docs ask apps to do at start-up.
      if (localStorage.getItem(SIGNED_IN_FLAG) === "1") void signIn();
    })();
    return () => {
      alive = false;
    };
  }, [signIn]);

  const pay = useCallback(
    async (intent: PayIntent, onPhase?: (p: PayPhase) => void) => {
      if (!tokenRef.current) throw new PayError("failed", "Sign in first.");
      const pi = await sdk();
      onPhase?.("wallet");
      return new Promise<{ pollId: string }>((resolve, reject) => {
        pi.createPayment(
          { amount: intent.amount, memo: intent.memo, metadata: intent.metadata },
          {
            onReadyForServerApproval: (paymentId) => {
              onPhase?.("approving");
              api("/api/payments/approve", { method: "POST", body: JSON.stringify({ paymentId }) })
                .then(() => onPhase?.("signing"))
                .catch((err: ApiError) => {
                  // The SDK retries approval on its own; a hard rejection means stop.
                  if (err.status >= 400 && err.status < 500) reject(new PayError("failed", err.message));
                });
            },
            onReadyForServerCompletion: (paymentId, txid) => {
              onPhase?.("completing");
              api<{ pollId: string }>("/api/payments/complete", { method: "POST", body: JSON.stringify({ paymentId, txid }) })
                .then((r) => resolve({ pollId: r.pollId }))
                .catch((err: ApiError) => reject(new PayError("failed", err.message)));
            },
            onCancel: (paymentId) => {
              api("/api/payments/cancel", { method: "POST", body: JSON.stringify({ paymentId }) }).catch(() => {});
              reject(new PayError("cancelled", "Payment cancelled. Nothing was charged."));
            },
            onError: (error, payment) => {
              if (payment?.identifier) onIncompletePayment(payment);
              reject(new PayError("failed", error?.message || "The payment didn't go through."));
            },
          },
        );
      });
    },
    [api, sdk, onIncompletePayment],
  );

  const share = useCallback(
    async (title: string, text: string, url: string): Promise<"shared" | "copied" | "failed"> => {
      try {
        if (detectEnv() === "pi" && window.Pi?.openShareDialog) {
          window.Pi.openShareDialog(title, `${text} ${url}`);
          return "shared";
        }
        if (navigator.share) {
          await navigator.share({ title, text, url });
          return "shared";
        }
        await navigator.clipboard.writeText(url);
        return "copied";
      } catch {
        try {
          await navigator.clipboard.writeText(url);
          return "copied";
        } catch {
          return "failed";
        }
      }
    },
    [],
  );

  const value = useMemo<PiCtx>(
    () => ({ env, user, signingIn, authError, signIn, signOut, api, pay, share, requirePiBrowser: setSheet }),
    [env, user, signingIn, authError, signIn, signOut, api, pay, share],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {env === "mock" && (
        <div className="dev-banner" role="note">
          Local dev mock · no real Pi moves
        </div>
      )}
      <OpenInPiBrowser reason={sheet} onClose={() => setSheet(null)} />
    </Ctx.Provider>
  );
}
