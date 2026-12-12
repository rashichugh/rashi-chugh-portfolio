import { googleDriveResumeUrl } from "@/lib/resume";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { SiteContent } from "@/types/content";

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const site = (await request.json()) as SiteContent;
  if (!site.name || !site.email) return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
  // Old local-PDF values are retired; keep unrelated legacy edits saveable.
  if (site.resumeUrl?.startsWith("/resume/")) site.resumeUrl = "";
  if (site.resumeUrl && !googleDriveResumeUrl(site.resumeUrl)) return NextResponse.json({ error: "Resume must be a Google Drive file-sharing link." }, { status: 400 });
  site.resumeUrl = googleDriveResumeUrl(site.resumeUrl) || "";
  const { error } = await auth.supabase.from("site_settings").upsert({ id: 1, data: site, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
