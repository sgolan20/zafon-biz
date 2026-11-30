"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import type { Story } from "@/lib/stories";

type Biz = { id: string; name: string; town: string };

/** Write / edit a "הכירו את העסק" story (admin). */
export function StoryEditor({ story, businesses }: { story: Story | null; businesses: Biz[] }) {
  const router = useRouter();
  const [businessId, setBusinessId] = useState(story?.businessId ?? "");
  const [title, setTitle] = useState(story?.title ?? "");
  const [excerpt, setExcerpt] = useState(story?.excerpt ?? "");
  const [body, setBody] = useState(story?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(story?.status === "published" ? story.slug : null);

  async function save(status: "draft" | "published") {
    setBusy(true);
    setError(null);
    const res = await fetch(story ? `/api/admin/stories/${story.id}/` : "/api/admin/stories/", {
      method: story ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, title, excerpt, body, status }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; id?: string; slug?: string };
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "השמירה נכשלה");
      return;
    }
    setSavedSlug(status === "published" ? (data.slug ?? null) : null);
    if (!story && data.id) router.replace(`/admin/stories/${data.id}/`);
    else router.refresh();
  }

  async function remove() {
    if (!story || !confirm("למחוק את הכתבה?")) return;
    setBusy(true);
    await fetch(`/api/admin/stories/${story.id}/`, { method: "DELETE" });
    router.replace("/admin/stories/");
  }

  const field =
    "w-full rounded-lg border border-input bg-white px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

  return (
    <div className="space-y-5 rounded-2xl border bg-white p-5 sm:p-6">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">על איזה עסק</span>
        <select value={businessId} onChange={(e) => setBusinessId(e.target.value)} className={`${field} h-11`}>
          <option value="">בחרו עסק...</option>
          {businesses.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} · {b.town}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">כותרת</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="המאפייה שנשארה לאפות גם כשכולם עזבו"
          className={`${field} h-11`}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">תקציר</span>
        <span className="mb-1 block text-xs text-muted-foreground">
          שניים-שלושה משפטים שמופיעים בכרטיס ובדף הבית. עד 300 תווים.
        </span>
        <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} maxLength={300} className={`${field} py-2`} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">הכתבה</span>
        <span className="mb-1 block text-xs text-muted-foreground">
          שורה ריקה = פסקה חדשה. שורה שמתחילה ב-&quot;## &quot; = כותרת משנה. שורה שמתחילה ב-&quot;&gt; &quot; = ציטוט
          מודגש.
        </span>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={18} className={`${field} py-2 leading-relaxed`} />
      </label>

      {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {savedSlug && (
        <p className="rounded-lg bg-success/10 p-3 text-sm text-success">
          הכתבה באוויר:{" "}
          <a href={`/stories/${savedSlug}/`} target="_blank" className="font-bold underline">
            לצפייה
          </a>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => save("published")}
          className="inline-flex items-center gap-2 min-h-11 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {story?.status === "published" ? "שמירה" : "פרסום"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => save("draft")}
          className="inline-flex items-center min-h-11 rounded-xl border px-5 font-semibold disabled:opacity-60"
        >
          {story?.status === "published" ? "החזרה לטיוטה" : "שמירה כטיוטה"}
        </button>
        {story && (
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className="mr-auto inline-flex items-center gap-1.5 min-h-11 rounded-xl px-4 text-sm text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            מחיקה
          </button>
        )}
      </div>
    </div>
  );
}
