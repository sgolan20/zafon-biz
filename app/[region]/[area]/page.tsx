import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { areaHero, areaPath, findArea, inPlace, regionPath } from "@/lib/regions";
import { Directory } from "@/components/Directory";
import { SupportBanner } from "@/components/SupportBanner";
import { JoinSection } from "@/components/JoinSection";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ region: string; area: string }> };

async function resolve(params: Props["params"]) {
  const { region: regionId, area: areaId } = await params;
  const found = findArea(areaId);
  if (!found || found.region.id !== regionId || found.region.hidden) return undefined;
  return found;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const { area } = found;
  return {
    title: `עסקים ובעלי מקצוע ${inPlace(area.name)}`,
    description: `אינדקס חינמי של עסקים מקומיים ${inPlace(area.name)}: ${area.blurb}. מוצאים עסק קרוב, מתקשרים או שולחים וואטסאפ ישירות.`,
  };
}

/** One area: the page the old single-region site used to be. */
export default async function AreaPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { region, area } = found;
  const placeIn = inPlace(area.name);
  const others = region.areas.filter((a) => a.id !== area.id);

  return (
    <>
      <Directory
        hero={areaHero(region, area)}
        basePath={areaPath(region, area)}
        areaIds={[area.id]}
        placeIn={placeIn}
        showcaseEyebrow={`הפנים של העסקים ${placeIn}`}
      />

      {others.length > 0 && (
        <section className="container-page pb-6">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,35,26,0.05)]">
            <Link
              href={regionPath(region)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              <ArrowRight className="h-4 w-4" />
              לכל האזורים {inPlace(region.name)}
            </Link>
            <span className="text-sm text-muted-foreground">· עוד אזורים:</span>
            {others.map((a) => (
              <Link
                key={a.id}
                href={areaPath(region, a)}
                className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground hover:bg-primary-soft hover:text-primary"
              >
                {a.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {region.id === "north" && <SupportBanner />}
      <div className="h-10" />
      <JoinSection />
    </>
  );
}
