/** POST /api/admin/stories/ — create a "הכירו את העסק" story (admin only). */
import { fail, json, readJson, requireAdmin } from "@/lib/api";
import { getBusinessById } from "@/lib/db";
import { saveStory, storySchema } from "@/lib/stories";

export async function POST(req: Request) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const parsed = storySchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "פרטים לא תקינים");
  if (!(await getBusinessById(parsed.data.businessId))) return fail("העסק לא נמצא");
  const story = await saveStory(null, parsed.data);
  return json({ ok: true, id: story.id, slug: story.slug });
}
