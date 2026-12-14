import type { PiSdk } from "./pi-types";

/**
 * LOCAL DEVELOPMENT ONLY (NEXT_PUBLIC_PI_MOCK=1). Imitates the Pi SDK so the
 * whole product can be clicked through on localhost. Payments go to the
 * in-memory mock Platform API on the dev server; nothing touches Pi Network.
 * Choose the dev identity with ?as=<name> once; it is remembered.
 */
export function createMockSdk(getToken: () => string | null): PiSdk {
  const wallet = async (body: unknown) => {
    const res = await fetch("/api/dev/mock-wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken() ?? ""}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`mock wallet: ${res.status}`);
    return res.json();
  };
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  return {
    init() {},
    async authenticate() {
      const fromQuery = new URLSearchParams(location.search).get("as");
      if (fromQuery) localStorage.setItem("hc_mock_user", fromQuery);
      const name = (localStorage.getItem("hc_mock_user") ?? "dev_pioneer").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 40) || "dev_pioneer";
      await sleep(250);
      return { accessToken: `mock:uid_${name}:${name}`, user: { uid: `uid_${name}`, username: name } };
    },
    createPayment(data, cb) {
      (async () => {
        let id = "";
        try {
          const p = await wallet({ action: "create", ...data });
          id = p.identifier;
          await sleep(500);
          cb.onReadyForServerApproval(id);
          // The real wallet waits for the server to approve before letting the user sign.
          for (let i = 0; i < 20; i++) {
            await sleep(400);
            try {
              const { txid } = await wallet({ action: "submit", paymentId: id });
              cb.onReadyForServerCompletion(id, txid);
              return;
            } catch {
              /* not approved yet */
            }
          }
          throw new Error("approval timed out");
        } catch (err) {
          cb.onError(err as Error, id ? { identifier: id, transaction: null } : undefined);
        }
      })();
    },
  };
}
