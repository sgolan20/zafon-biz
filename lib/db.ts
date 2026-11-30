/**
 * D1 data layer (Cloudflare). Server-only.
 *
 * All pages render on demand inside the Worker and read straight from D1,
 * so admin/owner changes appear on the live site immediately.
 */
import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Business, BusinessStatus, BusinessSummary, Category, Town } from "./types";

export function getEnv(): CloudflareEnv {
  return getCloudflareContext().env;
}

export function getDb(): D1Database {
  return getEnv().DB;
}

type BusinessRow = {
  id: string;
  owner_id: string | null;
  status: BusinessStatus;
  name: string;
  slug: string;
  description: string;
  short_description: string | null;
  category: string;
  sub_category: string | null;
  tags: string | null;
  town: string;
  region: string | null;
  address: string | null;
  contact_name: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  opening_hours: string | null;
  facebook: string | null;
  instagram: string | null;
  created_at: string;
  updated_at: string | null;
  approved_at: string | null;
  approved_by: string | null;
  shuffle_seed: number;
  cover_key: string | null;
  logo_key: string | null;
  owner_key: string | null;
  ships_nationwide: number;
  reopened: number;
  story: string;
};

/** Businesses created before the rebrand to meko.biz are "founding businesses". */
export const FOUNDING_CUTOFF = "2026-12-01";

const u = <T,>(v: T | null): T | undefined => (v === null ? undefined : v);

/** Public URL of an R2 object (served by app/media/[...key]/route.ts). */
export function mediaUrl(key: string | null | undefined): string | undefined {
  return key ? `/media/${key}` : undefined;
}

export function rowToBusiness(r: BusinessRow): Business {
  let tags: string[] | undefined;
  if (r.tags) {
    try {
      tags = JSON.parse(r.tags);
    } catch {
      tags = undefined;
    }
  }
  return {
    id: r.id,
    ownerId: u(r.owner_id),
    status: r.status,
    name: r.name,
    slug: r.slug,
    description: r.description,
    shortDescription: u(r.short_description),
    category: r.category,
    subCategory: u(r.sub_category),
    tags,
    town: r.town,
    region: u(r.region),
    address: u(r.address),
    contactName: r.contact_name,
    phone: r.phone,
    whatsapp: u(r.whatsapp),
    email: u(r.email),
    website: u(r.website),
    openingHours: u(r.opening_hours),
    facebook: u(r.facebook),
    instagram: u(r.instagram),
    createdAt: r.created_at,
    updatedAt: u(r.updated_at),
    approvedAt: u(r.approved_at),
    approvedBy: u(r.approved_by),
    shuffleSeed: r.shuffle_seed,
    coverUrl: mediaUrl(r.cover_key),
    logoUrl: mediaUrl(r.logo_key),
    ownerPhotoUrl: mediaUrl(r.owner_key),
    shipsNationwide: r.ships_nationwide === 1,
    reopened: r.reopened === 1,
    story: r.story || undefined,
    isFounding: r.created_at < FOUNDING_CUTOFF,
  };
}

/**
 * Approved businesses, optionally only those whose town is in one of the
 * given areas (a business belongs to an area through its town).
 */
export async function getApprovedBusinesses(areaIds?: string[]): Promise<Business[]> {
  if (areaIds && areaIds.length === 0) return [];
  const db = getDb();
  const stmt = areaIds
    ? db
        .prepare(
          `SELECT b.* FROM businesses b JOIN towns t ON t.name = b.town
           WHERE b.status = 'approved' AND t.area_id IN (${areaIds.map(() => "?").join(",")})`,
        )
        .bind(...areaIds)
    : db.prepare("SELECT * FROM businesses WHERE status = 'approved'");
  const { results } = await stmt.all<BusinessRow>();
  return results.map(rowToBusiness);
}

/** Today's date in Israel (YYYY-MM-DD). */
export function israelDay(d = new Date()): string {
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
}

/** +1 call / WhatsApp click for a business today (ignored for unknown ids). */
export async function recordContactClick(businessId: string, kind: "phone" | "whatsapp") {
  await getDb()
    .prepare(
      `INSERT INTO contact_clicks (business_id, kind, day, n)
       SELECT id, ?, ?, 1 FROM businesses WHERE id = ? AND status = 'approved'
       ON CONFLICT (business_id, kind, day) DO UPDATE SET n = n + 1`,
    )
    .bind(kind, israelDay(), businessId)
    .run();
}

/** Total call + WhatsApp clicks since a day (YYYY-MM-DD), optionally per business. */
export async function getContactClicks(since: string): Promise<{ total: number; byBusiness: Record<string, { phone: number; whatsapp: number }> }> {
  const { results } = await getDb()
    .prepare("SELECT business_id, kind, SUM(n) AS n FROM contact_clicks WHERE day >= ? GROUP BY business_id, kind")
    .bind(since)
    .all<{ business_id: string; kind: "phone" | "whatsapp"; n: number }>();
  const byBusiness: Record<string, { phone: number; whatsapp: number }> = {};
  let total = 0;
  for (const r of results) {
    (byBusiness[r.business_id] ??= { phone: 0, whatsapp: 0 })[r.kind] = r.n;
    total += r.n;
  }
  return { total, byBusiness };
}

/** Number of approved businesses per area id. */
export async function getAreaCounts(): Promise<Record<string, number>> {
  const { results } = await getDb()
    .prepare(
      `SELECT t.area_id AS area, COUNT(*) AS n FROM businesses b JOIN towns t ON t.name = b.town
       WHERE b.status = 'approved' GROUP BY t.area_id`,
    )
    .all<{ area: string; n: number }>();
  return Object.fromEntries(results.map((r) => [r.area, r.n]));
}

/** Area id of a town, by name ("" if unknown). */
export async function getTownArea(townName: string): Promise<string> {
  const row = await getDb()
    .prepare("SELECT area_id FROM towns WHERE name = ? LIMIT 1")
    .bind(townName)
    .first<{ area_id: string }>();
  return row?.area_id ?? "";
}

export async function getBusinessBySlug(slug: string): Promise<Business | null> {
  const row = await getDb()
    .prepare("SELECT * FROM businesses WHERE slug = ? AND status = 'approved'")
    .bind(slug)
    .first<BusinessRow>();
  return row ? rowToBusiness(row) : null;
}

export async function getBusinessById(id: string): Promise<Business | null> {
  const row = await getDb()
    .prepare("SELECT * FROM businesses WHERE id = ?")
    .bind(id)
    .first<BusinessRow>();
  return row ? rowToBusiness(row) : null;
}

export async function getBusinessesByOwner(ownerId: string): Promise<Business[]> {
  const { results } = await getDb()
    .prepare("SELECT * FROM businesses WHERE owner_id = ? ORDER BY created_at")
    .bind(ownerId)
    .all<BusinessRow>();
  return results.map(rowToBusiness);
}

export async function getBusinessesByStatus(status: BusinessStatus): Promise<Business[]> {
  const order = status === "approved" ? "approved_at DESC" : "created_at DESC";
  const { results } = await getDb()
    .prepare(`SELECT * FROM businesses WHERE status = ? ORDER BY ${order}`)
    .bind(status)
    .all<BusinessRow>();
  return results.map(rowToBusiness);
}

export async function getCategories(): Promise<Category[]> {
  const { results } = await getDb()
    .prepare("SELECT id, name, icon, sort_order FROM categories ORDER BY sort_order")
    .all<{ id: string; name: string; icon: string; sort_order: number }>();
  return results.map((c) => ({ id: c.id, name: c.name, icon: c.icon, order: c.sort_order }));
}

/** All towns, or only those in the given areas. */
export async function getTowns(areaIds?: string[]): Promise<Town[]> {
  const db = getDb();
  const cols = "id, name, region, is_border_community, area_id";
  const stmt = areaIds
    ? db
        .prepare(
          `SELECT ${cols} FROM towns WHERE area_id IN (${areaIds.map(() => "?").join(",")}) ORDER BY name`,
        )
        .bind(...areaIds)
    : db.prepare(`SELECT ${cols} FROM towns ORDER BY name`);
  const { results } = await stmt.all<{
    id: string;
    name: string;
    region: string;
    is_border_community: number;
    area_id: string;
  }>();
  return results.map((t) => ({
    id: t.id,
    name: t.name,
    region: t.region,
    isBorderCommunity: t.is_border_community === 1,
    areaId: t.area_id,
  }));
}

/** Slim shape used by the listing grid and the search index. */
export function toBusinessSummary(b: Business): BusinessSummary {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    category: b.category,
    shortDescription: b.shortDescription,
    description: b.description,
    town: b.town,
    phone: b.phone,
    whatsapp: b.whatsapp,
    tags: b.tags,
    coverUrl: b.coverUrl,
    logoUrl: b.logoUrl,
    shipsNationwide: b.shipsNationwide,
    reopened: b.reopened,
    isFounding: b.isFounding,
  };
}

/** Editable business fields (shared by registration, owner edit, admin edit). */
export type BusinessFields = {
  name: string;
  description: string;
  category: string;
  town: string;
  contactName: string;
  phone: string;
  address?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  openingHours?: string;
  facebook?: string;
  instagram?: string;
  shipsNationwide?: boolean;
  reopened?: boolean;
  story?: string;
};

type TextField = Exclude<keyof BusinessFields, "shipsNationwide" | "reopened">;

const FIELD_COLUMNS: Record<TextField, string> = {
  name: "name",
  description: "description",
  category: "category",
  town: "town",
  contactName: "contact_name",
  phone: "phone",
  address: "address",
  whatsapp: "whatsapp",
  email: "email",
  website: "website",
  openingHours: "opening_hours",
  facebook: "facebook",
  instagram: "instagram",
  story: "story",
};

const emptyToNull = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export async function insertBusiness(input: {
  id: string;
  slug: string;
  ownerId: string | null;
  fields: BusinessFields;
}): Promise<void> {
  const f = input.fields;
  await getDb()
    .prepare(
      `INSERT INTO businesses (id, owner_id, status, name, slug, description, category, town,
         contact_name, phone, address, whatsapp, email, website, opening_hours, facebook,
         instagram, created_at, shuffle_seed, ships_nationwide, reopened, story)
       VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      input.id,
      input.ownerId,
      f.name.trim(),
      input.slug,
      f.description.trim(),
      f.category,
      f.town,
      f.contactName.trim(),
      f.phone.trim(),
      emptyToNull(f.address),
      emptyToNull(f.whatsapp),
      emptyToNull(f.email?.toLowerCase()),
      emptyToNull(f.website),
      emptyToNull(f.openingHours),
      emptyToNull(f.facebook),
      emptyToNull(f.instagram),
      new Date().toISOString(),
      Math.floor(Math.random() * 1_000_000_000),
      f.shipsNationwide ? 1 : 0,
      f.reopened ? 1 : 0,
      f.story?.trim() ?? "",
    )
    .run();
}

export async function updateBusinessFields(id: string, fields: BusinessFields): Promise<void> {
  const keys = Object.keys(FIELD_COLUMNS) as TextField[];
  const sets = keys.map((k) => `${FIELD_COLUMNS[k]} = ?`).join(", ");
  const values = keys.map((k) => {
    const v = fields[k];
    if (k === "email") return emptyToNull(v?.toLowerCase());
    if (k === "story") return v?.trim() ?? "";
    return typeof v === "string" ? (v.trim() ? v.trim() : null) : null;
  });
  await getDb()
    .prepare(
      `UPDATE businesses SET ${sets}, ships_nationwide = ?, reopened = ?, updated_at = ? WHERE id = ?`,
    )
    .bind(
      ...values,
      fields.shipsNationwide ? 1 : 0,
      fields.reopened ? 1 : 0,
      new Date().toISOString(),
      id,
    )
    .run();
}

export type UserOverview = {
  id: string;
  email: string;
  role: "owner" | "admin";
  hasPassword: boolean;
  lastLoginAt?: string;
  businessNames: string[];
};

/** Every user with their businesses — for the admin "users" tab. */
export async function getUsersOverview(): Promise<UserOverview[]> {
  const { results } = await getDb()
    .prepare(
      `SELECT u.id, u.email, u.role, u.password_hash IS NOT NULL AS has_password,
              u.last_login_at, group_concat(b.name, '|') AS names
         FROM users u LEFT JOIN businesses b ON b.owner_id = u.id
        GROUP BY u.id
        ORDER BY u.role = 'admin' DESC, u.email`,
    )
    .all<{
      id: string;
      email: string;
      role: "owner" | "admin";
      has_password: number;
      last_login_at: string | null;
      names: string | null;
    }>();
  return results.map((r) => ({
    id: r.id,
    email: r.email,
    role: r.role,
    hasPassword: r.has_password === 1,
    lastLoginAt: r.last_login_at ?? undefined,
    businessNames: r.names ? r.names.split("|") : [],
  }));
}
