import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getApprovedBusinesses } from "@/lib/db";
import { getStoryById } from "@/lib/stories";
import { StoryEditor } from "@/components/admin/StoryEditor";

export const dynamic = "force-dynamic";

/** Admin: write or edit a story ("new" = a new one). */
export default async function AdminStoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login/?next=/admin/stories/${id}/`);
  if (user.role !== "admin") redirect("/account/");

  const story = id === "new" ? null : await getStoryById(id);
  if (id !== "new" && !story) notFound();
  const businesses = (await getApprovedBusinesses())
    .map((b) => ({ id: b.id, name: b.name, town: b.town }))
    .sort((a, b) => a.name.localeCompare(b.name, "he"));

  return (
    <div className="container-page py-8 max-w-3xl">
      <Link href="/admin/stories/" className="text-sm text-muted-foreground hover:text-primary">
        ← כל הכתבות
      </Link>
      <h1 className="text-2xl font-bold mb-6">{story ? "עריכת כתבה" : "כתבה חדשה"}</h1>
      <StoryEditor story={story} businesses={businesses} />
    </div>
  );
}
