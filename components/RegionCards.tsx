import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";

export type PlaceCard = {
  href: string;
  name: string;
  blurb: string;
  image: string;
  count: number;
};

/** Area grids sized to their count so rows come out even (5 = 2+1 / 3 with featureFirst). */
const AREA_COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-3",
};

/**
 * Photo cards for regions (home page) or areas (region page). A place with no
 * businesses yet still links through, marked "בקרוב" so it invites the
 * first businesses to join.
 */
export function PlaceCards({
  places,
  size = "lg",
  featureFirst = false,
}: {
  places: PlaceCard[];
  size?: "lg" | "sm";
  /** First card spans two columns (lg: 2+2 / 4 = two even rows for 7 cards). */
  featureFirst?: boolean;
}) {
  return (
    <div
      className={`grid gap-4 sm:gap-5 ${
        size === "lg" ? "sm:grid-cols-2 lg:grid-cols-4" : `sm:grid-cols-2 ${AREA_COLS[places.length] ?? "lg:grid-cols-4"}`
      }`}
    >
      {places.map((p, i) => (
        <Link
          key={p.href}
          href={p.href}
          className={`group relative flex overflow-hidden rounded-[22px] bg-ink shadow-[0_1px_2px_rgba(16,35,26,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(16,35,26,0.18)] ${
            size === "lg" ? "h-[260px] sm:h-[320px]" : "h-[210px] sm:h-[230px]"
          } ${featureFirst && i === 0 ? "sm:col-span-2" : ""}`}
        >
          <Image
            src={p.image}
            alt=""
            fill
            sizes={size === "lg" ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[rgba(14,32,24,0.92)] via-[rgba(14,32,24,0.35)] to-transparent"
          />
          <span className="absolute top-3 right-3 rounded-full px-3 py-1 text-[13px] font-bold shadow-sm backdrop-blur bg-white/90 text-primary">
            {p.count > 0 ? `${p.count} עסקים` : "בקרוב"}
          </span>
          <span className="relative mt-auto flex w-full items-end justify-between gap-3 p-5 sm:p-6">
            <span className="flex flex-col gap-1">
              <span
                className={`font-extrabold leading-tight text-white ${
                  size === "lg" ? "text-2xl sm:text-[28px]" : "text-lg sm:text-xl"
                }`}
              >
                {p.name}
              </span>
              <span className="inline-flex items-start gap-1.5 text-sm text-[#e3ddd0]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {p.blurb}
              </span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform group-hover:-translate-x-1">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Empty state for an area or region with no approved businesses yet. */
export function ComingSoon({ placeIn }: { placeIn: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[22px] border border-dashed border-[#d9cfbb] bg-white px-6 py-14 text-center">
      <span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-[#8a5a10]">בקרוב</span>
      <h2 className="text-2xl sm:text-3xl font-extrabold">עדיין אין כאן עסקים</h2>
      <p className="max-w-md text-[17px] leading-relaxed text-muted-foreground">
        meko.biz מתחיל לפעול {placeIn}. יש לכם עסק באזור? היו הראשונים שמופיעים כאן. הרישום חינם
        ולוקח שתי דקות.
      </p>
      <Link
        href="/register/"
        className="mt-1 inline-flex min-h-12 items-center rounded-xl bg-primary px-6 text-base font-bold text-primary-foreground hover:bg-primary/90"
      >
        הוסיפו את העסק שלכם
      </Link>
    </div>
  );
}
