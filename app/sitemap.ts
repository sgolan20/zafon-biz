import type { MetadataRoute } from "next";
import { getApprovedBusinesses } from "@/lib/db";
import { siteUrl } from "@/lib/notify";
import { VISIBLE_REGIONS, areaPath, regionPath } from "@/lib/regions";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const SITE_URL = siteUrl();
  const businesses = await getApprovedBusinesses();

  const businessEntries: MetadataRoute.Sitemap = businesses.map((b) => ({
    url: `${SITE_URL}/business/${b.slug}/`,
    lastModified: b.approvedAt ? new Date(b.approvedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const placeEntries: MetadataRoute.Sitemap = VISIBLE_REGIONS.flatMap((r) => [
    { url: `${SITE_URL}${regionPath(r)}`, changeFrequency: "daily" as const, priority: 0.9 },
    ...r.areas.map((a) => ({
      url: `${SITE_URL}${areaPath(r, a)}`,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
  ]);

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/about/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/register/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: `${SITE_URL}/deals/`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/stories/`, changeFrequency: "weekly", priority: 0.8 },
    ...placeEntries,
    ...businessEntries,
  ];
}
