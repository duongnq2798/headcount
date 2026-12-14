import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

/** Pi Developer Portal domain verification: https://<domain>/validation-key.txt */
export function GET() {
  if (!env.piValidationKey) return new Response("Not configured", { status: 404 });
  return new Response(env.piValidationKey, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
