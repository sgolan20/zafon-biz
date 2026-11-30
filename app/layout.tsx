import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CtaTracker } from "@/components/CtaTracker";
import { ClickTracker } from "@/components/ClickTracker";

const heebo = Heebo({
  variable: "--font-heebo",
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["hebrew", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://zafon-biz.sgolan20.workers.dev"),
  title: {
    default: "meko.biz | העסקים של הצפון: קונים מהצפון, מחזקים את הצפון",
    template: "%s | meko.biz",
  },
  description:
    "meko.biz - הבית של העסקים העצמאיים בצפון: בעלי מקצוע, מסעדות, יצרנים וחנויות מהגליל, מהגולן ומקו העימות. רבים שולחים לכל הארץ. מזמינים ישירות, בלי עמלות.",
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
    title: "meko.biz | העסקים של הצפון",
    description:
      "קונים מהצפון, מחזקים את הצפון. עסקים מהגליל ומהגולן, רבים שולחים לכל הארץ.",
  },
  twitter: {
    card: "summary_large_image",
    title: "meko.biz",
    description: "העסקים של הצפון. קונים מהצפון, מחזקים את הצפון.",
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
      <ClickTracker />
    </html>
  );
}
