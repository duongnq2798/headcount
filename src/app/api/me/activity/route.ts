import { getCtx, session } from "@/lib/server/deps";
import { route } from "@/lib/server/errors";
import { listMine } from "@/lib/server/polls";

export const GET = route(async (req) => {
  const s = await session(req);
  return Response.json(await listMine(await getCtx(), s.uid));
});
