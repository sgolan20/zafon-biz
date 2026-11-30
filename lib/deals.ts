/**
 * "מבצעי השבוע" — offers a business publishes itself (table `deals`).
 * Active = ends_on >= today (Israel). Only approved businesses' deals show.
 */
import { z } from "zod";
import { getDb, israelDay, mediaUrl, rowToBusiness, toBusinessSummary } from "./db";
import type { BusinessSummary } from "./types";

export const MAX_ACTIVE_DEALS = 2;
export const MAX_DEAL_DAYS = 30;

export type Deal = {
  id: string;
  businessId: string;
  title: string;
  details: string;
  endsOn: string;
  createdAt: string;
  imageUrl?: string;
  imageKey?: string;
};
export type DealWithBusiness = Deal & { business: BusinessSummary };

type DealRow = {
  id: string;
  business_id: string;
  title: string;
  details: string;
  ends_on: string;
  created_at: string;
  image_key: string | null;
};
const toDeal = (r: DealRow): Deal => ({
  id: r.id,
  businessId: r.business_id,
  title: r.title,
  details: r.details,
  endsOn: r.ends_on,
  createdAt: r.created_at,
  imageUrl: mediaUrl(r.image_key),
  imageKey: r.image_key ?? undefined,
});

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const dealSchema = z.object({
  title: z.string().trim().min(4, "כותרת קצרה מדי").max(80, "כותרת ארוכה מדי (עד 80 תווים)"),
  details: z.string().trim().max(300, "פרטים ארוכים מדי (עד 300 תווים)").optional().or(z.literal("")),
  endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "תאריך לא תקין"),
});

/** Active deals of approved businesses, newest first, optionally only in some areas. */
export async function getActiveDeals(areaIds?: string[], limit = 60): Promise<DealWithBusiness[]> {
  const today = israelDay();
  const areaFilter = areaIds?.length
    ? `AND b.town IN (SELECT name FROM towns WHERE area_id IN (${areaIds.map(() => "?").join(",")}))`
    : "";
  const { results } = await getDb()
    .prepare(
      `SELECT d.id AS d_id, d.business_id AS d_business_id, d.title AS d_title, d.details AS d_details,
              d.ends_on AS d_ends_on, d.created_at AS d_created_at, d.image_key AS d_image_key, b.*
         FROM deals d JOIN businesses b ON b.id = d.business_id
        WHERE d.ends_on >= ? AND b.status = 'approved' ${areaFilter}
        ORDER BY d.created_at DESC LIMIT ?`,
    )
    .bind(today, ...(areaIds ?? []), limit)
    .all<Record<string, unknown>>();
  return results.map((r) => ({
    ...toDeal({
      id: r.d_id as string,
      business_id: r.d_business_id as string,
      title: r.d_title as string,
      details: r.d_details as string,
      ends_on: r.d_ends_on as string,
      created_at: r.d_created_at as string,
      image_key: (r.d_image_key as string | null) ?? null,
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    business: toBusinessSummary(rowToBusiness(r as any)),
  }));
}

/** A business's deals; active only unless `all`. */
export async function getDealsForBusiness(businessId: string, all = false): Promise<Deal[]> {
  const { results } = await getDb()
    .prepare(
      `SELECT * FROM deals WHERE business_id = ? ${all ? "" : "AND ends_on >= ?"} ORDER BY created_at DESC`,
    )
    .bind(...(all ? [businessId] : [businessId, israelDay()]))
    .all<DealRow>();
  return results.map(toDeal);
}

/** Checks dates and the active-deal limit before anything is uploaded. */
export async function canCreateDeal(businessId: string, endsOn: string): Promise<string | null> {
  const today = israelDay();
  if (endsOn < today) return "תאריך הסיום כבר עבר";
  if (endsOn > addDays(today, MAX_DEAL_DAYS)) return `מבצע יכול לרוץ עד ${MAX_DEAL_DAYS} יום קדימה`;
  const active = await getDealsForBusiness(businessId);
  if (active.length >= MAX_ACTIVE_DEALS) {
    return `אפשר עד ${MAX_ACTIVE_DEALS} מבצעים פעילים בבת אחת. מחקו מבצע קודם.`;
  }
  return null;
}

export async function createDeal(
  businessId: string,
  input: z.infer<typeof dealSchema>,
  imageKey: string | null = null,
): Promise<{ deal?: Deal; error?: string }> {
  const today = israelDay();
  if (input.endsOn < today) return { error: "תאריך הסיום כבר עבר" };
  if (input.endsOn > addDays(today, MAX_DEAL_DAYS)) {
    return { error: `מבצע יכול לרוץ עד ${MAX_DEAL_DAYS} יום קדימה` };
  }
  const active = await getDealsForBusiness(businessId);
  if (active.length >= MAX_ACTIVE_DEALS) {
    return { error: `אפשר עד ${MAX_ACTIVE_DEALS} מבצעים פעילים בבת אחת. מחקו מבצע קודם.` };
  }
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const deal: Deal = {
    id,
    businessId,
    title: input.title,
    details: input.details ?? "",
    endsOn: input.endsOn,
    createdAt: new Date().toISOString(),
    imageUrl: mediaUrl(imageKey),
    imageKey: imageKey ?? undefined,
  };
  await getDb()
    .prepare(
      "INSERT INTO deals (id, business_id, title, details, ends_on, created_at, image_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(deal.id, deal.businessId, deal.title, deal.details, deal.endsOn, deal.createdAt, imageKey)
    .run();
  return { deal };
}

/** Deletes a deal; returns its image key so the caller can remove the file. */
export async function deleteDeal(businessId: string, dealId: string): Promise<string | null> {
  const row = await getDb()
    .prepare("SELECT image_key FROM deals WHERE id = ? AND business_id = ?")
    .bind(dealId, businessId)
    .first<{ image_key: string | null }>();
  await getDb().prepare("DELETE FROM deals WHERE id = ? AND business_id = ?").bind(dealId, businessId).run();
  return row?.image_key ?? null;
}

/** "בתוקף עד יום שישי 5.12" style label. */
export function endsLabel(endsOn: string): string {
  const today = israelDay();
  if (endsOn === today) return "בתוקף עד היום";
  if (endsOn === addDays(today, 1)) return "בתוקף עד מחר";
  const d = new Date(`${endsOn}T12:00:00Z`);
  const day = d.toLocaleDateString("he-IL", { weekday: "long", timeZone: "UTC" });
  return `בתוקף עד ${day} ${d.getUTCDate()}.${d.getUTCMonth() + 1}`;
}
