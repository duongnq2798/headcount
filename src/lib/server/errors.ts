import { ZodError } from "zod";
import { PiApiError } from "../pi/types";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const badRequest = (code: string, msg: string) => new HttpError(400, code, msg);
export const unauthorized = (msg = "Sign in with Pi to continue.") => new HttpError(401, "unauthorized", msg);
export const forbidden = (msg = "You can't do that.") => new HttpError(403, "forbidden", msg);
export const notFound = (msg = "Not found.") => new HttpError(404, "not_found", msg);
export const conflict = (code: string, msg: string) => new HttpError(409, code, msg);

/**
 * Classes can be duplicated across production route chunks, which breaks
 * `instanceof`. Classify errors by their name instead.
 */
const named = (err: unknown, name: string) => typeof err === "object" && err !== null && (err as { name?: string }).name === name;

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/** Wraps a route handler: maps known errors to JSON, hides internals for the rest. */
export function route<C>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (named(err, "HttpError")) {
        const e = err as HttpError;
        return Response.json({ error: e.code, message: e.message }, { status: e.status });
      }
      if (named(err, "ZodError")) {
        const first = (err as ZodError).issues[0];
        return Response.json(
          { error: "invalid_input", message: first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input." },
          { status: 400 },
        );
      }
      if (named(err, "PiApiError")) {
        const e = err as PiApiError;
        console.error("[pi-api]", e.message, e.status, JSON.stringify(e.body));
        return Response.json({ error: "pi_api_error", message: "Pi Network didn't respond as expected. Please try again." }, { status: 502 });
      }
      console.error("[unhandled]", err);
      return Response.json({ error: "internal", message: "Something went wrong on our side." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request): Promise<unknown> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) throw badRequest("bad_content_type", "Expected JSON.");
  try {
    return await req.json();
  } catch {
    throw badRequest("bad_json", "Malformed JSON.");
  }
}
