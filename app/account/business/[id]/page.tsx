import type { Metadata } from "next";
import { ACTIVE_AREA_IDS } from "@/lib/regions";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getBusinessById, getCategories, getTowns } from "@/lib/db";
import { BusinessEditForm } from "@/components/BusinessEditForm";
import { BusinessImagesEditor } from "@/components/BusinessImagesEditor";
import { DealsEditor } from "@/components/DealsEditor";
import { ShareKit } from "@/components/ShareKit";
import { siteUrl } from "@/lib/notify";
import { MAX_ACTIVE_DEALS, MAX_DEAL_DAYS, addDays, getDealsForBusiness } from "@/lib/deals";
import { israelDay } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "עריכת העסק",
  robots: { index: false, follow: false },
};

export default async function EditOwnBusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login/?next=/account/business/${id}/`);

  const [business, categories, towns] = await Promise.all([
    getBusinessById(id),
    getCategories(),
    getTowns(ACTIVE_AREA_IDS),
  ]);
  if (!business || business.ownerId !== user.id) notFound();

  const deals = await getDealsForBusiness(business.id);
  const today = israelDay();
  return (
    <div className="container-page py-8 sm:py-14 max-w-3xl">
      <Link
        href="/account/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        האזור האישי
      </Link>
      <h1 className="text-2xl sm:text-3xl font-bold mb-1">{business.name}</h1>
      <p className="text-sm text-muted-foreground mb-6">
        עדכון פרטי העסק. השינויים מופיעים באתר מיד אחרי השמירה.
      </p>
      <section className="mb-6">
        <h2 className="text-lg font-extrabold mb-1">תמונות</h2>
        <p className="text-sm text-muted-foreground mb-3">
          התמונה הראשית והלוגו מופיעים בכרטיס של העסק באינדקס ובדף העסק.
        </p>
        <BusinessImagesEditor
          businessId={business.id}
          coverUrl={business.coverUrl}
          logoUrl={business.logoUrl}
          ownerUrl={business.ownerPhotoUrl}
        />
      </section>
      {business.status === "approved" && (
        <section className="mb-6">
          <h2 className="text-lg font-extrabold mb-1">ערכת שיתוף</h2>
          <p className="text-sm text-muted-foreground mb-3">
            מדבקה, תמונה לסטורי והודעה מוכנה, כדי לספר ללקוחות שלכם שאתם ב-meko.
          </p>
          <ShareKit
            business={{
              name: business.name,
              town: business.town,
              category: business.category,
              coverUrl: business.coverUrl,
              logoUrl: business.logoUrl,
            }}
            pageUrl={`${siteUrl()}/business/${business.slug}/`}
          />
        </section>
      )}
      <section className="mb-6">
        <h2 className="text-lg font-extrabold mb-1">מבצעי השבוע</h2>
        <p className="text-sm text-muted-foreground mb-3">
          מבצע קצר מופיע בדף הבית, בדף העסק ובעמוד המבצעים, ונעלם לבד בתאריך שתבחרו.
        </p>
        <DealsEditor
          businessId={business.id}
          deals={deals}
          today={today}
          maxDay={addDays(today, MAX_DEAL_DAYS)}
          maxActive={MAX_ACTIVE_DEALS}
          approved={business.status === "approved"}
        />
      </section>
      <h2 className="text-lg font-extrabold mb-3">פרטי העסק</h2>
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <BusinessEditForm
          business={business}
          categories={categories}
          towns={towns}
          mode="owner"
          backHref="/account/"
        />
      </div>
    </div>
  );
}
