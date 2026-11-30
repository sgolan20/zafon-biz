/** PUT|DELETE /api/admin/stories/:id/ — edit or delete a story (admin only). */
import { fail, json, readJson, requireAdmin } from "@/lib/api";
import { getBusinessById } from "@/lib/db";
import { deleteStory, getStoryById, saveStory, storySchema } from "@/lib/stories";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const { id } = await params;
  if (!(await getStoryById(id))) return fail("הכתבה לא נמצאה", 404);
  const parsed = storySchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "פרטים לא תקינים");
  if (!(await getBusinessById(parsed.data.businessId))) return fail("העסק לא נמצא");
  const story = await saveStory(id, parsed.data);
  return json({ ok: true, id: story.id, slug: story.slug });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const { id } = await params;
  await deleteStory(id);
  return json({ ok: true });
}
