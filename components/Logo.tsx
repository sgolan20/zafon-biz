/* eslint-disable @next/next/no-img-element -- small static brand PNGs, no optimisation needed */
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/**
 * meko.biz logo: a map pin with a small shop, and the "meko.biz" wordmark
 * (made with GPT Image 2.6 in Kolbo; set built by scripts/brand/build-logo.mjs).
 *
 * - `dark`  = for light backgrounds (green letters); default is white letters
 *             for the dark header/hero.
 * - `full`  = larger, with the tagline under it (footer).
 */
export function Logo({ dark = false, full = false }: { dark?: boolean; full?: boolean }) {
  const img = (
    <img
      src={dark ? "/brand/meko/logo-light.png" : "/brand/meko/logo-dark.png"}
      alt={SITE_NAME}
      width={1164}
      height={342}
      className={`w-auto transition-opacity group-hover:opacity-90 ${
        full ? "h-[52px] sm:h-[60px]" : "h-[34px] sm:h-[42px]"
      }`}
    />
  );
  if (!full) return img;
  return (
    <span className="flex flex-col items-start gap-2">
      {img}
      <span className={`text-sm font-semibold ${dark ? "text-muted-foreground" : "text-[#cfd6d0]"}`}>
        {SITE_TAGLINE}
      </span>
    </span>
  );
}
