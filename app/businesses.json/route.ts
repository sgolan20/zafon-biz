import { getApprovedBusinesses, toBusinessSummary } from "@/lib/db";
import { findArea } from "@/lib/regions";
import { shuffleWithSeed, getTodayIsraelSeed } from "@/lib/shuffle";

/**
 * GET /businesses.json
 *
 * Slim JSON of every approved business (`BusinessSummary[]`), lazy-loaded by
 * BusinessGrid after first paint. `?areas=a,b` limits it to those areas
 * (area and region pages); unknown ids are ignored. Read live from D1 and
 * shuffled with today's Israel-local date so it matches the inline batch.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const param = new URL(req.url).searchParams.get("areas");
  const areaIds = param?.split(",").filter((id) => findArea(id));
  const businesses = await getApprovedBusinesses(param ? (areaIds ?? []) : undefined);
  const seed = getTodayIsraelSeed();
  const shuffled = shuffleWithSeed(businesses, seed);
  const summaries = shuffled.map(toBusinessSummary);
  return Response.json(summaries, {
    headers: { "Cache-Control": "public, max-age=60" },
  });
}
