import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { googleDriveResumeUrl } from "@/lib/resume";

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const body = await request.json().catch(() => null);
  if (typeof body?.resumeUrl !== "string") return NextResponse.json({ error: "A resume URL is required." }, { status: 400 });
  const resumeUrl = body.resumeUrl.trim() ? googleDriveResumeUrl(body.resumeUrl) : "";
  if (resumeUrl === null) return NextResponse.json({ error: "Use a Google Drive file-sharing link." }, { status: 400 });
  const { data, error: readError } = await auth.supabase.from("site_settings").select("data").eq("id", 1).single();
  if (readError || !data) return NextResponse.json({ error: "Could not load site settings." }, { status: 500 });
  const { error } = await auth.supabase.from("site_settings").update({ data: { ...data.data, resumeUrl }, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) return NextResponse.json({ error: "Could not save the resume link. Please try again." }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
