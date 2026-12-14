import { getCtx, optionalSession, session } from "@/lib/server/deps";
import { notFound, route } from "@/lib/server/errors";
import { discardDraft, getPollView } from "@/lib/server/polls";

type P = { params: Promise<{ id: string }> };

/** Viewer-specific poll state (my vote, unsealed results). Public pages render without it. */
export const GET = route<P>(async (req, { params }) => {
  const { id } = await params;
  const s = await optionalSession(req);
  const view = await getPollView(await getCtx(), id, s?.uid);
  if (!view) throw notFound("Poll not found.");
  return Response.json(view, { headers: { "Cache-Control": "private, no-store" } });
});

export const DELETE = route<P>(async (req, { params }) => {
  const { id } = await params;
  const s = await session(req);
  await discardDraft(await getCtx(), s.uid, id);
  return Response.json({ ok: true });
});
