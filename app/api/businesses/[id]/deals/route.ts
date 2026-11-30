/**
 * POST /api/businesses/:id/deals/ — publish a deal (business owner or admin).
 * multipart: title, details?, endsOn, file? (photo; the browser shrinks it to
 * WebP first, the server checks the real type and size).
 */
import { fail, json, requireUser } from "@/lib/api";
import { getBusinessById } from "@/lib/db";
import { canCreateDeal, createDeal, dealSchema } from "@/lib/deals";
import { MAX_IMAGE_BYTES, deleteMediaKey, saveDealImage, sniffImageType } from "@/lib/media";
import { rateLimit } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const g = await requireUser(req);
  if (g.error) return g.error;
  const business = await getBusinessById(id);
  if (!business || (g.user.role !== "admin" && business.ownerId !== g.user.id)) {
    return fail("העסק לא נמצא", 404);
  }
  if (business.status !== "approved") return fail("אפשר לפרסם מבצעים אחרי שהעסק מאושר");
  if (!(await rateLimit(`deal:${g.user.id}`, 20, 3600))) return fail("יותר מדי ניסיונות. נסו שוב בעוד שעה.", 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("בקשה לא תקינה");
  }
  const parsed = dealSchema.safeParse({
    title: form.get("title") ?? "",
    details: form.get("details") ?? "",
    endsOn: form.get("endsOn") ?? "",
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "פרטים לא תקינים");
  const blocked = await canCreateDeal(id, parsed.data.endsOn);
  if (blocked) return fail(blocked);

  let imageKey: string | null = null;
  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_IMAGE_BYTES) return fail("התמונה גדולה מדי (עד 6MB)");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniffImageType(bytes);
    if (!type) return fail("אפשר להעלות רק תמונות JPG, PNG או WebP");
    imageKey = await saveDealImage(id, bytes, type);
  }

  const { deal, error } = await createDeal(id, parsed.data, imageKey);
  if (error) {
    await deleteMediaKey(imageKey);
    return fail(error);
  }
  return json({ ok: true, deal });
}
