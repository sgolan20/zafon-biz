/**
 * POST /api/track/ { id, kind: "phone" | "whatsapp" }
 *
 * Counts a click on a business's call / WhatsApp button (one row per
 * business, kind and Israel day). No personal data is stored. Feeds the
 * impact counter on the home page and the owner's numbers in /account.
 */
import { clientIp, rateLimit } from "@/lib/auth";
import { fail, json, readJson, sameOrigin } from "@/lib/api";
import { recordContactClick } from "@/lib/db";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("בקשה לא חוקית", 403);
  const body = await readJson(req);
  const id = typeof body?.id === "string" ? body.id : "";
  const kind = body?.kind;
  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(id) || (kind !== "phone" && kind !== "whatsapp")) {
    return fail("בקשה לא תקינה");
  }
  if (!(await rateLimit(`track:${clientIp(req)}`, 120, 3600))) return json({ ok: true });
  await recordContactClick(id, kind);
  return json({ ok: true });
}
