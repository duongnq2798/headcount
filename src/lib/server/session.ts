import { SignJWT, jwtVerify } from "jose";
import { unauthorized } from "./errors";

export interface Session {
  uid: string;
  username: string;
}

const ISSUER = "headcount";
const TTL_SECONDS = 60 * 60 * 24 * 7;

function key(secret: string) {
  return new TextEncoder().encode(secret);
}

/**
 * Sessions are short JWTs held by the client and sent as a Bearer header. We
 * deliberately avoid cookies: Pi apps can run inside an iframe (the Pi sandbox),
 * where third-party cookies are unreliable, and a header-only token is not
 * vulnerable to CSRF.
 */
export async function createSessionToken(s: Session, secret: string): Promise<{ token: string; expiresAt: number }> {
  const expiresAt = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const token = await new SignJWT({ username: s.username })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.uid)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(key(secret));
  return { token, expiresAt };
}

export async function readSession(req: Request, secret: string): Promise<Session | null> {
  const header = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(header);
  if (!m) return null;
  try {
    const { payload } = await jwtVerify(m[1], key(secret), { issuer: ISSUER, algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.username !== "string") return null;
    return { uid: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}

export async function requireSession(req: Request, secret: string): Promise<Session> {
  const s = await readSession(req, secret);
  if (!s) throw unauthorized();
  return s;
}
