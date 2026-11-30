import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CtaTracker } from "@/components/CtaTracker";

const heebo = Heebo({
  variable: "--font-heebo",
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["hebrew", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://zafon-biz.sgolan20.workers.dev"),
  title: {
    default: "meko.biz | עסקים ובעלי מקצוע מהאזור שלכם",
    template: "%s | meko.biz",
  },
  description:
    "meko.biz - אינדקס חינמי של עסקים ובעלי מקצוע מקומיים. מצאו שירותים מהאזור שלכם והזמינו ישירות מבעלי העסקים. היום: קריית שמונה, אצבע הגליל ויישובי קו העימות.",
  keywords: [
    "meko",
    "עסקים מקומיים",
    "עסקים בצפון",
    "קריית שמונה",
    "אצבע הגליל",
    "קו העימות",
    "תמיכה בצפון",
    "בעלי מקצוע צפון",
    "תושבי הצפון",
    "אינדקס עסקים",
  ],
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: "meko.biz",
    title: "meko.biz | עסקים ובעלי מקצוע מהאזור שלכם",
    description:
      "אינדקס חינמי של עסקים ובעלי מקצוע מקומיים. מצאו שירותים מהאזור שלכם והזמינו ישירות.",
  },
  twitter: {
    card: "summary_large_image",
    title: "meko.biz",
    description: "אינדקס חינמי של עסקים ובעלי מקצוע מקומיים",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
      {process.env.NODE_ENV === "production" && (
        <GoogleAnalytics gaId="G-8VFREBTSH6" />
      )}
      <CtaTracker />
    </html>
  );
}
