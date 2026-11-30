import Link from "next/link";
import { ArrowLeft, Truck } from "lucide-react";
import { getApprovedBusinesses, getAreaCounts, getContactClicks, israelDay, toBusinessSummary } from "@/lib/db";
import { ACTIVE_AREA_IDS, VISIBLE_REGIONS, areaPath, type AreaHero } from "@/lib/regions";
import { shuffleWithSeed, getTodayIsraelSeed } from "@/lib/shuffle";
import { getLatestStory } from "@/lib/stories";
import { getActiveDeals } from "@/lib/deals";
import { DealCard } from "@/components/DealCard";
import { Directory } from "@/components/Directory";
import { PlaceCards } from "@/components/RegionCards";
import { BusinessCard } from "@/components/BusinessCard";
import { StoryCard } from "@/components/StoryCard";
import { SupportBanner } from "@/components/SupportBanner";
import { JoinSection } from "@/components/JoinSection";

export const dynamic = "force-dynamic";

const HOME_HERO: AreaHero = {
  eyebrow: "meko.biz · העסקים של הצפון",
  title: ["קונים מהצפון.", "מחזקים את הצפון."],
  text: "בעלי מקצוע, מסעדות, חקלאים, יצרנים וחנויות מהגליל ומהגולן. רבים מהם שולחים לכל הארץ. כל הזמנה מהם היא תמיכה ישירה בכלכלה של הצפון.",
  image: "/images/v2/hero.jpg",
  video: "/images/v2/hero.mp4",
};

/** Below this many monthly clicks the impact line stays hidden (looks empty). */
const IMPACT_MIN = 20;

/**
 * meko.biz home — the north only (Dec 2026): the businesses of the Galilee
 * and Golan, the ones that deliver to the rest of Israel, the business of the
 * week, and the areas of the north.
 */
export default async function HomePage() {
  const [areaCounts, businesses, story, clicks, deals] = await Promise.all([
    getAreaCounts(),
    getApprovedBusinesses(ACTIVE_AREA_IDS),
    getLatestStory(),
    getContactClicks(`${israelDay().slice(0, 7)}-01`),
    getActiveDeals(ACTIVE_AREA_IDS, 7),
  ]);

  const shippers = shuffleWithSeed(
    businesses.filter((b) => b.shipsNationwide),
    getTodayIsraelSeed(),
  );
  const north = VISIBLE_REGIONS[0];
  const areas = north.areas.map((a) => ({
    href: areaPath(north, a),
    name: a.name,
    blurb: a.blurb,
    image: a.hero?.image ?? north.image,
    count: areaCounts[a.id] ?? 0,
  }));

  return (
    <>
      <Directory
        hero={HOME_HERO}
        basePath="/"
        areaIds={ACTIVE_AREA_IDS}
        placeIn="בצפון"
        showcaseEyebrow="הפנים של הצפון"
        afterHero={
          <>
            {clicks.total >= IMPACT_MIN && (
              <p className="container-page mt-6 text-center text-[15px] text-muted-foreground">
                החודש הופנו <strong className="text-primary">{clicks.total.toLocaleString("he-IL")}</strong> פניות
                ישירות לעסקים בצפון, בלי מתווכים ובלי עמלות.
              </p>
            )}

            {story && (
              <section className="container-page pt-16 sm:pt-20">
                <StoryCard story={story} featured />
                <div className="mt-3 text-left">
                  <Link href="/stories/" className="text-sm font-bold text-primary hover:underline">
                    כל הסיפורים ←
                  </Link>
                </div>
              </section>
            )}

            {deals.length > 0 && (
              <section id="deals" className="container-page pt-16 sm:pt-20 scroll-mt-24">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="eyebrow">מתעדכן כל שבוע</span>
                    <h2 className="text-3xl sm:text-[40px] leading-[1.1] font-extrabold tracking-tight">
                      מבצעי השבוע בצפון
                    </h2>
                  </div>
                  <Link href="/deals/" className="font-bold text-primary hover:underline">
                    כל המבצעים ←
                  </Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 items-start">
                  {deals.slice(0, 6).map((d) => (
                    <DealCard key={d.id} deal={d} />
                  ))}
                </div>
              </section>
            )}

            <section id="delivery" className="container-page pt-16 sm:pt-20 scroll-mt-24">
              <div className="rounded-[26px] bg-ink px-5 py-8 sm:px-10 sm:py-12 text-white">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-[620px]">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-gold-text">
                      <Truck className="h-4 w-4" />
                      הצפון מגיע אליכם
                    </span>
                    <h2 className="mt-2 text-3xl sm:text-[40px] font-extrabold leading-[1.1] tracking-tight">
                      גרים במרכז? אפשר לקנות מהצפון.
                    </h2>
                    <p className="mt-2 text-lg leading-relaxed text-[#cfd6d0]">
                      עסקים מהגליל ומהגולן ששולחים לכל הארץ או נותנים שירות מרחוק: יין, גבינות, דבש,
                      קרמיקה, ציוד מחשבים ועוד. אותה איכות, וכל הכסף נשאר בצפון.
                    </p>
                  </div>
                  {shippers.length > 0 && (
                    <Link
                      href="/?ship=1#businesses"
                      className="inline-flex items-center gap-2 min-h-12 rounded-xl bg-accent px-5 font-bold text-accent-foreground"
                    >
                      כל {shippers.length} העסקים ששולחים
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                  )}
                </div>
                {shippers.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 text-foreground">
                    {shippers.slice(0, 3).map((b) => (
                      <BusinessCard key={b.id} business={toBusinessSummary(b)} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-[#e3ddd0]">
                    בעלי עסקים: שולחים לכל הארץ? סמנו את זה באזור האישי, תחת „מה מיוחד בעסק שלכם”,
                    ותופיעו כאן מול קונים מכל הארץ.{" "}
                    <Link href="/account/" className="font-bold text-gold-text underline">
                      לאזור האישי
                    </Link>
                  </div>
                )}
              </div>
            </section>

            <section id="areas" className="container-page pt-16 sm:pt-20 scroll-mt-24">
              <div className="mb-8 flex flex-col gap-2.5">
                <span className="eyebrow">האזורים בצפון</span>
                <h2 className="text-3xl sm:text-[40px] leading-[1.1] font-extrabold tracking-tight">
                  מקריית שמונה ועד העמקים
                </h2>
              </div>
              <PlaceCards places={areas} size="sm" featureFirst={areas.length === 5} />
            </section>
          </>
        }
      />
      <SupportBanner />
      <div className="h-10" />
      <JoinSection />
    </>
  );
}
