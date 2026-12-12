import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { About } from "@/components/about";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata("About", "Meet Rashi Chugh, a Gurugram-based graphic designer, illustrator, motion designer and video editor.", "/about");

export default async function AboutPage() {
  const site = await getSiteContent();
  return <About initialSite={site} />;
}
