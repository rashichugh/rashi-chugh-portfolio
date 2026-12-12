import type { Metadata } from "next";

const primaryOrigin = "https://rashi-chugh-portfolio.vercel.app";

export function siteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    const url = new URL(configured || primaryOrigin);
    if (process.env.NODE_ENV === "production" && (url.protocol !== "https:" || /^(localhost|127\.|\[::1\])/.test(url.hostname))) return primaryOrigin;
    if (url.username || url.password || !["http:", "https:"].includes(url.protocol)) return primaryOrigin;
    return url.origin;
  } catch { return primaryOrigin; }
}

export function pageMetadata(title: string, description: string, path: string, image = "/images/og-rashi.png"): Metadata {
  const url = new URL(path, siteOrigin()).toString();
  const socialTitle = `${title} — Rashi Chugh`;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { title: socialTitle, description, url, type: "website", images: [{ url: image, alt: socialTitle }] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}
