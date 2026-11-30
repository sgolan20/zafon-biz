import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/** Lets phones add the site to the home screen with the meko.biz icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} · ${SITE_TAGLINE}`,
    short_name: "meko",
    description: "אינדקס חינמי של עסקים ובעלי מקצוע מקומיים",
    lang: "he",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F4EE",
    theme_color: "#10231A",
    icons: [
      { src: "/brand/meko/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/meko/app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
