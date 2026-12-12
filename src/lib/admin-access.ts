import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function isAllowedAdmin(email: string): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient()
    .from("allowed_admins")
    .select("email")
    .eq("email", email.trim().toLowerCase())
    .eq("active", true)
    .maybeSingle();
  if (error) throw new Error("Unable to verify admin access");
  return Boolean(data);
}

export function safeAdminNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return "/";
  return value;
}
