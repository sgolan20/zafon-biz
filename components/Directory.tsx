import { getApprovedBusinesses, getCategories, getTowns, toBusinessSummary } from "@/lib/db";
import { shuffleWithSeed, getTodayIsraelSeed } from "@/lib/shuffle";
import type { AreaHero } from "@/lib/regions";
import { Hero, HeroStats } from "./Hero";
import { BusinessTypesShowcase } from "./BusinessTypesShowcase";
import { BusinessGrid } from "./BusinessGrid";
import { ComingSoon } from "./RegionCards";

/**
 * Hero + stats + category tiles + searchable grid, for the whole country or
 * for a set of areas (a region or one area). Rendered on each request.
 *
 * Only the first INITIAL_COUNT businesses are inlined; BusinessGrid lazy-loads
 * the rest from `/businesses.json` (scoped with ?areas=). Both use the same
 * daily shuffle (seed = today's date in Israel).
 */
const INITIAL_COUNT = 30;

export async function Directory({
  hero,
  basePath,
  areaIds,
  placeIn,
  showcaseEyebrow,
  afterHero,
}: {
  hero: AreaHero;
  basePath: string;
  /** Undefined = whole country. */
  areaIds?: string[];
  /** "בגליל המערבי" — used in labels; omit for the whole country. */
  placeIn?: string;
  showcaseEyebrow?: string;
  /** Rendered between the stats and the directory (region/area cards). */
  afterHero?: React.ReactNode;
}) {
  const [businesses, categories, towns] = await Promise.all([
    getApprovedBusinesses(areaIds),
    getCategories(),
    getTowns(areaIds),
  ]);

  const seed = getTodayIsraelSeed();
  const shuffled = shuffleWithSeed(businesses, seed);
  const initialBusinesses = shuffled.slice(0, INITIAL_COUNT).map(toBusinessSummary);

  const categoryCounts: Record<string, number> = {};
  const townCounts: Record<string, number> = {};
  for (const b of businesses) {
    categoryCounts[b.category] = (categoryCounts[b.category] ?? 0) + 1;
    townCounts[b.town] = (townCounts[b.town] ?? 0) + 1;
  }
  // Towns that actually have businesses, most businesses first.
  const activeTowns = Object.keys(townCounts).sort((a, b) => townCounts[b] - townCounts[a]);
  // The grid's town filter only needs towns with businesses (the full list has 1,300).
  const filterTowns = towns.filter((t) => townCounts[t.name]);

  return (
    <>
      <Hero towns={activeTowns} hero={hero} basePath={basePath} />
      <HeroStats
        businessCount={businesses.length}
        townCount={placeIn ? towns.length : activeTowns.length}
        townLabel={placeIn ? `יישובים ${placeIn}` : "יישובים עם עסקים"}
        categoryCount={categories.length}
      />

      {afterHero}

      {businesses.length > 0 ? (
        <>
          <BusinessTypesShowcase
            categoryCounts={categoryCounts}
            categoryTotal={categories.length}
            basePath={basePath}
            eyebrow={showcaseEyebrow}
          />
          <section id="businesses" className="container-page pt-16 sm:pt-20 pb-16 scroll-mt-4">
            <BusinessGrid
              initialBusinesses={initialBusinesses}
              totalCount={businesses.length}
              categories={categories}
              categoryCounts={categoryCounts}
              towns={filterTowns}
              areaIds={areaIds}
              countLabel={placeIn ? `עסקים ${placeIn}` : "עסקים בכל הארץ"}
            />
          </section>
        </>
      ) : (
        <section id="businesses" className="container-page pt-16 pb-16">
          <ComingSoon placeIn={placeIn ?? "באזור"} />
        </section>
      )}
    </>
  );
}
