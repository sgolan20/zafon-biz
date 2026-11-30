import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAreaCounts } from "@/lib/db";
import { areaPath, getRegion, inPlace } from "@/lib/regions";
import { Directory } from "@/components/Directory";
import { PlaceCards } from "@/components/RegionCards";
import { JoinSection } from "@/components/JoinSection";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ region: string }> };

function visibleRegion(id: string) {
  const region = getRegion(id);
  return region && !region.hidden ? region : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const region = visibleRegion((await params).region);
  if (!region) return {};
  return {
    title: `עסקים ובעלי מקצוע ${inPlace(region.name)}`,
    description: `אינדקס חינמי של עסקים מקומיים ${inPlace(region.name)}: ${region.blurb}. מוצאים עסק קרוב, מתקשרים או שולחים וואטסאפ ישירות.`,
  };
}

/** A region: its areas, and every business in all of them. */
export default async function RegionPage({ params }: Props) {
  const region = visibleRegion((await params).region);
  if (!region) notFound();

  const areaCounts = await getAreaCounts();
  const areas = region.areas.map((a) => ({
    href: areaPath(region, a),
    name: a.name,
    blurb: a.blurb,
    image: a.hero?.image ?? region.image,
    count: areaCounts[a.id] ?? 0,
  }));
  const placeIn = inPlace(region.name);

  return (
    <>
      <Directory
        hero={{
          eyebrow: `meko.biz · ${region.name}`,
          title: [`עסקים ${placeIn}.`, "קונים קרוב לבית."],
          text: `בעלי מקצוע, מסעדות, חנויות ונותני שירות ${placeIn}: ${region.blurb}. בחרו אזור או חפשו ישר.`,
          image: region.image,
        }}
        basePath={`/${region.id}/`}
        areaIds={region.areas.map((a) => a.id)}
        placeIn={placeIn}
        showcaseEyebrow={`הפנים של העסקים ${placeIn}`}
        afterHero={
          <section id="areas" className="container-page pt-20 sm:pt-24 scroll-mt-24">
            <div className="mb-8 flex flex-col gap-2.5">
              <span className="eyebrow">האזורים {placeIn}</span>
              <h2 className="text-3xl sm:text-[40px] leading-[1.1] font-extrabold tracking-tight">
                בחרו את האזור שלכם
              </h2>
            </div>
            <PlaceCards places={areas} size="sm" featureFirst={areas.length === 5} />
          </section>
        }
      />
      <div className="h-10" />
      <JoinSection />
    </>
  );
}
