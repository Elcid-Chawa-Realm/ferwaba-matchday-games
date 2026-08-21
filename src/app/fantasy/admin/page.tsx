import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isFantasyAdmin } from "@/lib/fantasy/admin";
import AdminPanel from "./AdminPanel";

export default async function FantasyAdminPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isFantasyAdmin(user.id))) redirect("/fantasy");
  const admin = createAdminClient();
  const { data: rounds } = await admin
    .from("fantasy_rounds")
    .select(
      "id,name,locks_at,status,published,game:fantasy_games(id,name,external_game_id,livestats_url)",
    )
    .order("locks_at", { ascending: false });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-black">Fantasy Operations</h1>
      <p className="mt-2 mb-8 opacity-70">
        Pilot administration: roster import, official stats sync, scoring and
        publishing.
      </p>
      <AdminPanel rounds={rounds ?? []} />
    </main>
  );
}
