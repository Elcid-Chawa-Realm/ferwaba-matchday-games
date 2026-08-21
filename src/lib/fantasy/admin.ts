import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function isFantasyAdmin(userId: string) {
  const { data } = await createAdminClient()
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  return Boolean(data);
}

export async function assertFantasyAdmin(_req?: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isFantasyAdmin(user.id)))
    throw new Error("UNAUTHORIZED");
  return user;
}
