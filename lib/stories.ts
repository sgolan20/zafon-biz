/**
 * "הכירו את העסק" — weekly stories about one business (table `stories`).
 * Body is plain text: blank line = new paragraph, a line starting with "## "
 * is a sub-heading, a line starting with "> " is a pull quote.
 */
import { z } from "zod";
import { getDb, getBusinessById } from "./db";
import type { Business } from "./types";

export type StoryStatus = "draft" | "published";

export type Story = {
  id: string;
  businessId: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  status: StoryStatus;
  publishedAt?: string;
  createdAt: string;
};

export type StoryWithBusiness = Story & { business: Business | null };

type StoryRow = {
  id: string;
  business_id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  status: StoryStatus;
  published_at: string | null;
  created_at: string;
};

const toStory = (r: StoryRow): Story => ({
  id: r.id,
  businessId: r.business_id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt,
  body: r.body,
  status: r.status,
  publishedAt: r.published_at ?? undefined,
  createdAt: r.created_at,
});

async function withBusiness(stories: Story[]): Promise<StoryWithBusiness[]> {
  return Promise.all(stories.map(async (s) => ({ ...s, business: await getBusinessById(s.businessId) })));
}

/** Published stories, newest first. */
export async function getPublishedStories(limit = 50): Promise<StoryWithBusiness[]> {
  const { results } = await getDb()
    .prepare(
      "SELECT * FROM stories WHERE status = 'published' ORDER BY published_at DESC LIMIT ?",
    )
    .bind(limit)
    .all<StoryRow>();
  return withBusiness(results.map(toStory));
}

/** The business of the week: the newest published story. */
export async function getLatestStory(): Promise<StoryWithBusiness | null> {
  const [s] = await getPublishedStories(1);
  return s ?? null;
}

export async function getStoryBySlug(slug: string, includeDrafts = false) {
  const row = await getDb()
    .prepare(`SELECT * FROM stories WHERE slug = ? ${includeDrafts ? "" : "AND status = 'published'"}`)
    .bind(slug)
    .first<StoryRow>();
  if (!row) return null;
  const [s] = await withBusiness([toStory(row)]);
  return s;
}

export async function getStoryById(id: string): Promise<Story | null> {
  const row = await getDb().prepare("SELECT * FROM stories WHERE id = ?").bind(id).first<StoryRow>();
  return row ? toStory(row) : null;
}

/** Published story about a business, if any (for a link on its page). */
export async function getStoryForBusiness(businessId: string): Promise<Story | null> {
  const row = await getDb()
    .prepare(
      "SELECT * FROM stories WHERE business_id = ? AND status = 'published' ORDER BY published_at DESC LIMIT 1",
    )
    .bind(businessId)
    .first<StoryRow>();
  return row ? toStory(row) : null;
}

/** Every story, drafts first (admin). */
export async function getAllStories(): Promise<StoryWithBusiness[]> {
  const { results } = await getDb()
    .prepare("SELECT * FROM stories ORDER BY status = 'draft' DESC, COALESCE(published_at, created_at) DESC")
    .all<StoryRow>();
  return withBusiness(results.map(toStory));
}

export const storySchema = z.object({
  businessId: z.string().min(1, "יש לבחור עסק"),
  title: z.string().trim().min(4, "כותרת קצרה מדי").max(120, "כותרת ארוכה מדי"),
  excerpt: z.string().trim().min(10, "תקציר קצר מדי").max(300, "תקציר ארוך מדי (עד 300 תווים)"),
  body: z.string().trim().min(50, "הכתבה קצרה מדי").max(20000),
  status: z.enum(["draft", "published"]),
});
export type StoryInput = z.infer<typeof storySchema>;

function slugFor(title: string, id: string) {
  const base = title
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return `${base}-${id.slice(0, 6)}`;
}

export async function saveStory(id: string | null, input: StoryInput): Promise<Story> {
  const now = new Date().toISOString();
  const db = getDb();
  if (!id) {
    const newId = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    await db
      .prepare(
        `INSERT INTO stories (id, business_id, slug, title, excerpt, body, status, published_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        newId,
        input.businessId,
        slugFor(input.title, newId),
        input.title,
        input.excerpt,
        input.body,
        input.status,
        input.status === "published" ? now : null,
        now,
      )
      .run();
    return (await getStoryById(newId))!;
  }
  const existing = await getStoryById(id);
  if (!existing) throw new Error("not found");
  const publishedAt =
    input.status === "published" ? (existing.publishedAt ?? now) : null;
  await db
    .prepare(
      `UPDATE stories SET business_id = ?, title = ?, excerpt = ?, body = ?, status = ?,
         published_at = ?, updated_at = ? WHERE id = ?`,
    )
    .bind(input.businessId, input.title, input.excerpt, input.body, input.status, publishedAt, now, id)
    .run();
  return (await getStoryById(id))!;
}

export async function deleteStory(id: string) {
  await getDb().prepare("DELETE FROM stories WHERE id = ?").bind(id).run();
}

/** Splits a story body into renderable blocks. */
export function storyBlocks(body: string): { kind: "p" | "h" | "quote"; text: string }[] {
  return body
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) =>
      b.startsWith("## ")
        ? { kind: "h" as const, text: b.slice(3).trim() }
        : b.startsWith("> ")
          ? { kind: "quote" as const, text: b.replace(/^>\s?/gm, "").trim() }
          : { kind: "p" as const, text: b },
    );
}
