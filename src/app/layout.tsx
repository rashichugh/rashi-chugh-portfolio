import { siteOrigin } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { MotionConfig } from "framer-motion";
import { AdminProvider } from "@/components/admin-provider";
import { CustomCursor, ScrollProgress } from "@/components/motion";
import { DialogProvider } from "@/components/dialog";
import { RouteTransition } from "@/components/route-transition";
import { SiteHeader } from "@/components/site-header";
import { SiteLoader } from "@/components/site-loader";
import { StickerCollectionProvider } from "@/components/sticker-collection";
import { StickerDrawer } from "@/components/sticker-drawer";
import { getAdminContext } from "@/lib/auth";
import { getSiteContent } from "@/lib/content";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: { default: "Rashi Chugh — Graphic Designer & Motion Artist", template: "%s — Rashi Chugh" },
  description: "Graphic design, brand identities, illustration, motion graphics and video editing by Rashi Chugh, a visual designer based in Gurugram, India.",
  robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : undefined,
  keywords: ["Rashi Chugh", "graphic designer", "motion graphics", "video editor", "brand identity", "Gurugram"],
  openGraph: {
    title: "Rashi Chugh — Making ideas look alive.",
    description: "Graphic design, motion and video — with colour, character and a little bit of mischief.",
    type: "website",
    images: [{ url: "/images/og-rashi.png", width: 1200, height: 630, alt: "Rashi Chugh — Making ideas look alive" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rashi Chugh — Making ideas look alive.",
    description: "Graphic design, motion and video by Rashi Chugh.",
    images: ["/images/og-rashi.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F0E6",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [admin, site] = await Promise.all([getAdminContext(), getSiteContent()]);
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#top">Skip to main content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Person", "@id": `${siteOrigin()}/#person`, name: "Rashi Chugh", url: siteOrigin(), jobTitle: "Graphic Designer & Motion Artist", sameAs: ["https://www.behance.net/rashichugh"] },
            { "@type": "WebSite", "@id": `${siteOrigin()}/#website`, url: siteOrigin(), name: "Rashi Chugh — Portfolio", author: { "@id": `${siteOrigin()}/#person` } },
          ],
        }).replace(/</g, "\\u003c") }} />
        <MotionConfig reducedMotion="user">
          <DialogProvider>
            <AdminProvider context={admin}>
              <StickerCollectionProvider>
                <SiteLoader />
                <ScrollProgress />
                <CustomCursor />
                <SiteHeader site={site} />
                <RouteTransition>{children}</RouteTransition>
                <StickerDrawer />
              </StickerCollectionProvider>
            </AdminProvider>
          </DialogProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
