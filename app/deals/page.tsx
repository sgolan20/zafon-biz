import type { Metadata } from "next";
import Link from "next/link";
import { ACTIVE_AREA_IDS } from "@/lib/regions";
import { getActiveDeals } from "@/lib/deals";
import { DealCard } from "@/components/DealCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "מבצעי השבוע בצפון",
  description: "המבצעים של העסקים בגליל, בגולן ובקו העימות, מתעדכנים כל שבוע. פונים ישירות לבעל העסק בוואטסאפ.",
};

export default async function DealsPage() {
  const deals = await getActiveDeals(ACTIVE_AREA_IDS);
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mb-10 max-w-2xl">
        <span className="eyebrow">מתעדכן כל שבוע</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-black tracking-tight">מבצעי השבוע בצפון</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          מבצעים שבעלי העסקים מהגליל ומהגולן פרסמו בעצמם. פונים ישירות לבעל העסק, בלי מתווכים
          ובלי עמלות.
        </p>
      </div>
      {deals.length === 0 ? (
        <div className="rounded-[22px] border border-dashed bg-white p-10 text-center">
          <p className="text-lg font-bold">עדיין אין מבצעים השבוע.</p>
          <p className="mt-1 text-muted-foreground">
            יש לכם עסק בצפון? פרסמו מבצע מ
            <Link href="/account/" className="font-bold text-primary underline">
              האזור האישי
            </Link>{" "}
            והוא יופיע כאן ובדף הבית.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 items-start">
          {deals.map((d) => (
            <DealCard key={d.id} deal={d} />
          ))}
        </div>
      )}
    </div>
  );
}
