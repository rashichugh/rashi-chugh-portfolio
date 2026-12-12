import { NextRequest, NextResponse } from "next/server";
import { isAllowedAdmin, safeAdminNext } from "@/lib/admin-access";
import { contactRateLimit, jsonError, validEmail } from "@/lib/contact-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return jsonError("Invalid request origin.", 403);
  if (!contactRateLimit(request, "admin-login", 5)) return jsonError("Too many sign-in attempts. Please try again in a few minutes.", 429);
  let body;
  try { body = await request.json(); } catch { return jsonError("Invalid request.", 400); }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!validEmail(email)) return jsonError("Please enter a valid email address.", 400);
  try {
    // Check before making any Auth request: unlisted/inactive addresses must
    // neither receive a magic link nor create a user through this form.
    if (!await isAllowedAdmin(email)) return jsonError("This email is not authorized for Studio access.", 403);
    const supabase = await createSupabaseServerClient();
    if (!supabase) return jsonError("Admin sign-in is unavailable. Please try again later.", 503);
    const redirect = new URL("/auth/callback", request.nextUrl.origin);
    redirect.searchParams.set("next", safeAdminNext(body.next));
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirect.toString() },
    });
    if (error) return jsonError("Could not send your sign-in link. Please try again later.", error.status === 429 ? 429 : 502);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return jsonError("Unable to verify admin access right now. Please try again later.", 503);
  }
}
