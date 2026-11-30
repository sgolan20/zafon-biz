import { getAreaCounts } from "@/lib/db";
import { VISIBLE_REGIONS, regionPath, type AreaHero } from "@/lib/regions";
import { Directory } from "@/components/Directory";
import { PlaceCards } from "@/components/RegionCards";
import { JoinSection } from "@/components/JoinSection";

export const dynamic = "force-dynamic";

const HOME_HERO: AreaHero = {
  eyebrow: "meko.biz · אינדקס העסקים המקומיים",
  title: ["כל העסקים המקומיים.", "במקום אחד."],
  text: "בעלי מקצוע, מסעדות, חנויות ונותני שירות מכל הארץ, לפי אזורים. מוצאים עסק קרוב לבית, מתקשרים או שולחים וואטסאפ ישירות. חינם, בלי עמלות.",
  image: "/images/regions/home.jpg",
};

/** meko.biz home: the whole country, and a way into every region. */
export default async function HomePage() {
  const areaCounts = await getAreaCounts();
  const regions = VISIBLE_REGIONS.map((r) => ({
    href: regionPath(r),
    name: r.name,
    blurb: r.blurb,
    image: r.image,
    count: r.areas.reduce((sum, a) => sum + (areaCounts[a.id] ?? 0), 0),
  }));

  return (
    <>
      <Directory
        hero={HOME_HERO}
        basePath="/"
        afterHero={
          <section id="regions" className="container-page pt-20 sm:pt-24 scroll-mt-24">
            <div className="mb-8 flex max-w-[640px] flex-col gap-2.5">
              <span className="eyebrow">בחרו אזור</span>
              <h2 className="text-3xl sm:text-[44px] leading-[1.1] font-extrabold tracking-tight">
                העסקים הכי קרובים אליכם
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                כל אזור עם העסקים, בעלי המקצוע והשירותים שלו. אזור שמסומן &quot;בקרוב&quot; מחכה
                לעסקים הראשונים שלו.
              </p>
            </div>
            <PlaceCards places={regions} featureFirst={regions.length % 4 === 3} />
          </section>
        }
      />
      <div className="h-10" />
      <JoinSection />
    </>
  );
}
