import { describe, expect, it } from "vitest";
import { route } from "@/lib/server/errors";

// Simulates a production bundle where the error class is a duplicate copy, so
// `instanceof` would fail. Mapping must still work by name.
class PiApiError extends Error {
  name = "PiApiError";
  status = 401;
  body = { error: "Invalid/missing API key" };
}
class HttpError extends Error {
  name = "HttpError";
  constructor(
    readonly status: number,
    readonly code: string,
    m: string,
  ) {
    super(m);
  }
}

const call = (err: unknown) => route(async () => Promise.reject(err))(new Request("http://x/"), {});

describe("route error mapping", () => {
  it("maps Pi API failures to 502 without leaking details", async () => {
    const res = await call(new PiApiError("Pi API /payments/x failed with 401"));
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toContain("API key");
  });
  it("keeps HttpError status and code", async () => {
    const res = await call(new HttpError(409, "already_voted", "nope"));
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe("already_voted");
  });
  it("hides unknown errors", async () => {
    const res = await call(new Error("db password is hunter2"));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("hunter2");
  });
});
