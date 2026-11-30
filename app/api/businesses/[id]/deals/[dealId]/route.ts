/** DELETE /api/businesses/:id/deals/:dealId/ — remove a deal (owner or admin). */
import { fail, json, requireUser, sameOrigin } from "@/lib/api";
import { getBusinessById } from "@/lib/db";
import { deleteDeal } from "@/lib/deals";
import { deleteMediaKey } from "@/lib/media";

type Ctx = { params: Promise<{ id: string; dealId: string }> };

export async function DELETE(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail("בקשה לא חוקית", 403);
  const { id, dealId } = await params;
  const g = await requireUser(req);
  if (g.error) return g.error;
  const business = await getBusinessById(id);
  if (!business || (g.user.role !== "admin" && business.ownerId !== g.user.id)) {
    return fail("העסק לא נמצא", 404);
  }
  await deleteMediaKey(await deleteDeal(id, dealId));
  return json({ ok: true });
}
