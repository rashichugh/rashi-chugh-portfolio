import { siteOrigin } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = siteOrigin();
  if (process.env.VERCEL_ENV === "preview") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/auth", "/api/", "/work/new"] }, sitemap: `${base}/sitemap.xml` };
}
