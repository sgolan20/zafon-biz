import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAllStories } from "@/lib/stories";

export const dynamic = "force-dynamic";

/** Admin: every "הכירו את העסק" story, drafts first. */
export default async function AdminStoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/admin/stories/");
  if (user.role !== "admin") redirect("/account/");
  const stories = await getAllStories();

  return (
    <div className="container-page py-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link href="/admin/" className="text-sm text-muted-foreground hover:text-primary">
            ← פאנל ניהול
          </Link>
          <h1 className="text-2xl font-bold">הכירו את העסק</h1>
          <p className="text-sm text-muted-foreground">
            כתבה בשבוע על עסק אחר. הכתבה האחרונה שפורסמה היא „העסק של השבוע” בדף הבית.
          </p>
        </div>
        <Link
          href="/admin/stories/new/"
          className="inline-flex items-center gap-1.5 min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
          כתבה חדשה
        </Link>
      </div>

      {stories.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-white p-8 text-center text-muted-foreground">
          עדיין אין כתבות. כתבו את הראשונה.
        </p>
      ) : (
        <ul className="divide-y rounded-2xl border bg-white">
          {stories.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="font-bold">{s.title}</div>
                <div className="text-sm text-muted-foreground">
                  {s.business?.name ?? "עסק שנמחק"}
                  {s.publishedAt && ` · פורסם ${new Date(s.publishedAt).toLocaleDateString("he-IL")}`}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  s.status === "published" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                }`}
              >
                {s.status === "published" ? "פורסם" : "טיוטה"}
              </span>
              <Link href={`/admin/stories/${s.id}/`} className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:border-primary">
                עריכה
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
