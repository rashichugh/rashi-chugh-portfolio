import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdmin, safeAdminNext } from "@/lib/admin-access";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeAdminNext(request.nextUrl.searchParams.get("next"));
  const supabase = await createSupabaseServerClient();
  const denied = () => NextResponse.redirect(new URL("/auth", request.nextUrl.origin));
  if (!code || !supabase) return denied();
  try {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return denied();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user?.email || !await isAllowedAdmin(user.email)) {
      await supabase.auth.signOut();
      return denied();
    }
    return NextResponse.redirect(new URL(next, request.nextUrl.origin));
  } catch {
    await supabase.auth.signOut();
    return denied();
  }
}
