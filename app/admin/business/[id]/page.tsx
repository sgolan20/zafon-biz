import { notFound, redirect } from "next/navigation";
import { ACTIVE_AREA_IDS } from "@/lib/regions";
import { getCurrentUser } from "@/lib/auth";
import { getBusinessById, getCategories, getTowns } from "@/lib/db";
import { BusinessEditForm } from "@/components/BusinessEditForm";
import { BusinessImagesEditor } from "@/components/BusinessImagesEditor";
import { DealsEditor } from "@/components/DealsEditor";
import { MAX_ACTIVE_DEALS, MAX_DEAL_DAYS, addDays, getDealsForBusiness } from "@/lib/deals";
import { israelDay } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminEditBusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login/?next=/admin/business/${id}/`);
  if (user.role !== "admin") redirect("/account/");

  const [business, categories, towns] = await Promise.all([
    getBusinessById(id),
    getCategories(),
    getTowns(ACTIVE_AREA_IDS),
  ]);
  if (!business) notFound();

  const deals = await getDealsForBusiness(business.id);
  const today = israelDay();
  return (
    <div className="container-page py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">עריכה: {business.name}</h1>
      <p className="text-sm text-muted-foreground mb-6">
        סטטוס: {business.status === "approved" ? "מאושר" : business.status === "pending" ? "ממתין" : "נדחה"}
      </p>
      <div className="mb-6">
        <BusinessImagesEditor
          businessId={business.id}
          coverUrl={business.coverUrl}
          logoUrl={business.logoUrl}
          ownerUrl={business.ownerPhotoUrl}
        />
      </div>
      <div className="mb-6">
        <h2 className="text-lg font-extrabold mb-3">מבצעי השבוע</h2>
        <DealsEditor
          businessId={business.id}
          deals={deals}
          today={today}
          maxDay={addDays(today, MAX_DEAL_DAYS)}
          maxActive={MAX_ACTIVE_DEALS}
          approved={business.status === "approved"}
        />
      </div>
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <BusinessEditForm
          business={business}
          categories={categories}
          towns={towns}
          mode="admin"
          backHref="/admin/"
        />
      </div>
    </div>
  );
}
