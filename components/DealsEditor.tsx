"use client";

/* eslint-disable @next/next/no-img-element -- previews of picked files and R2 photos */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Megaphone, Trash2, X } from "lucide-react";
import type { Deal } from "@/lib/deals";
import { shrinkImage } from "./BusinessImagesEditor";

/**
 * Publish / remove "מבצעי השבוע" for one business (owner area + admin edit).
 * A deal goes live at once and disappears by itself after its end date.
 */
export function DealsEditor({
  businessId,
  deals,
  today,
  maxDay,
  maxActive,
  approved,
}: {
  businessId: string;
  deals: Deal[];
  /** Israel date (YYYY-MM-DD) — passed from the server so it matches validation. */
  today: string;
  maxDay: string;
  maxActive: number;
  approved: boolean;
}) {
  const router = useRouter();
  const defaultEnd = (() => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 7);
    const s = d.toISOString().slice(0, 10);
    return s > maxDay ? maxDay : s;
  })();
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [endsOn, setEndsOn] = useState(defaultEnd);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const endpoint = `/api/businesses/${businessId}/deals/`;

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.append("title", title);
    form.append("details", details);
    form.append("endsOn", endsOn);
    if (photo) form.append("file", photo.blob, "deal.webp");
    const res = await fetch(endpoint, { method: "POST", body: form });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "הפרסום נכשל");
      return;
    }
    setTitle("");
    setDetails("");
    clearPhoto();
    router.refresh();
  }

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const blob = await shrinkImage(file, 1200, 1200);
      if (photo) URL.revokeObjectURL(photo.preview);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "לא הצלחנו לקרוא את התמונה");
    }
  }

  function clearPhoto() {
    if (photo) URL.revokeObjectURL(photo.preview);
    setPhoto(null);
  }

  async function remove(id: string) {
    if (!confirm("להסיר את המבצע?")) return;
    setBusy(true);
    await fetch(`${endpoint}${id}/`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  if (!approved) {
    return (
      <p className="rounded-2xl border border-dashed bg-white p-5 text-sm text-muted-foreground">
        אפשר לפרסם מבצעים אחרי שהעסק מאושר ומופיע באתר.
      </p>
    );
  }

  const field =
    "w-full rounded-lg border border-input bg-white px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";
  const full = deals.length >= maxActive;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[#eae3d5] bg-white p-4 sm:p-5">
      {deals.length > 0 && (
        <ul className="flex flex-col gap-2">
          {deals.map((d) => (
            <li key={d.id} className="flex items-start gap-3 rounded-xl bg-accent-soft px-4 py-3">
              {d.imageUrl ? (
                <img src={d.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
              ) : (
                <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-[#8a5a10]" />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold">{d.title}</div>
                {d.details && <div className="text-sm text-muted-foreground">{d.details}</div>}
                <div className="mt-0.5 text-xs font-semibold text-[#8a5a10]">
                  באוויר עד {d.endsOn.split("-").reverse().join(".")}
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(d.id)}
                disabled={busy}
                aria-label={`הסרת המבצע ${d.title}`}
                className="rounded-lg p-2 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {full ? (
        <p className="text-sm text-muted-foreground">
          יש לכם {maxActive} מבצעים באוויר, וזה המקסימום. כדי לפרסם מבצע חדש, הסירו אחד מהם.
        </p>
      ) : (
        <form onSubmit={publish} className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-semibold">מה המבצע?</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
              placeholder="20% הנחה על ארוחת בוקר עד סוף השבוע"
              className={`${field} h-11`}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">פרטים (לא חובה)</span>
            <input
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={300}
              placeholder="בהצגת המבצע מהאתר. לא כולל שתייה."
              className={`${field} h-11`}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">בתוקף עד</span>
            <input
              type="date"
              value={endsOn}
              min={today}
              max={maxDay}
              onChange={(e) => setEndsOn(e.target.value)}
              required
              className={`${field} h-11`}
            />
          </label>
          <div className="sm:col-span-2 flex items-center gap-3">
            {photo ? (
              <span className="relative">
                <img src={photo.preview} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label="הסרת התמונה"
                  className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 min-h-11 rounded-xl border border-dashed border-input px-4 text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary"
            >
              <ImagePlus className="h-4 w-4" />
              {photo ? "החלפת תמונה" : "הוספת תמונה (לא חובה)"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              onChange={pickPhoto}
              className="hidden"
            />
          </div>
          {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy || title.trim().length < 4}
            className="sm:col-span-2 inline-flex items-center justify-center gap-2 min-h-11 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Megaphone className="h-4 w-4" />}
            פרסום המבצע
          </button>
        </form>
      )}
    </div>
  );
}
