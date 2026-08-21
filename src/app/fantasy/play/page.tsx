import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import TeamBuilder from "./TeamBuilder";

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ round?: string }>;
}) {
  const { round: roundId } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-black">Sign in to play</h1>
        <p className="mt-3">
          Sign in or create an account to build your fantasy team.
        </p>
        <Link
          href="/sign-in?next=/fantasy/play"
          className="mt-6 inline-flex rounded bg-court-electric px-5 py-3 font-black text-court-night"
        >
          Sign in
        </Link>
      </main>
    );

  const roundQuery = supabase
    .from("fantasy_rounds")
    .select("id,name,locks_at,status,game:fantasy_games(competition_id)")
    .order("locks_at", { ascending: true });
  const { data: rounds } = roundId
    ? await roundQuery.eq("id", roundId)
    : await roundQuery;
  const round = rounds?.[0];
  if (!round) return <main className="p-8">Fantasy round not found.</main>;
  if (round.status !== "open" || new Date(round.locks_at) <= new Date())
    return <main className="p-8">Selections for this round are locked.</main>;
  const competitionId = (round.game as any).competition_id;
  const { data: players } = await supabase
    .from("fantasy_players")
    .select("id,name,jersey,team_id,team:fantasy_teams(name)")
    .eq("competition_id", competitionId)
    .order("name");
  const { data: savedEntry } = await supabase
    .from("fantasy_entries")
    .select("id,display_name, selections:fantasy_selections(player_id,role)")
    .eq("round_id", round.id)
    .eq("user_id", user.id)
    .maybeSingle();
  const savedSelections = (savedEntry?.selections ?? []) as {
    player_id: string;
    role: "NORMAL" | "CAPTAIN" | "X_FACTOR";
  }[];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black">Build Your Fantasy Five</h1>
      <p className="mt-2 mb-8 opacity-70">
        Choose 5 players · max 3 per club · Captain ×2 · X-Factor ×1.5
      </p>
      {!players?.length && (
        <p className="mb-8 rounded border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
          No players have been imported for this competition yet. An admin must
          import the complete roster before teams can be built.
        </p>
      )}
      {!!players?.length && (
        <p className="mb-4 text-sm opacity-60">
          {players.length} players available
        </p>
      )}
      <TeamBuilder
        roundId={round.id}
        players={(players ?? []) as any}
        initialName={
          savedEntry?.display_name ?? user.user_metadata?.display_name ?? ""
        }
        initialSelected={savedSelections.map(
          (selection) => selection.player_id,
        )}
        initialCaptain={
          savedSelections.find((selection) => selection.role === "CAPTAIN")
            ?.player_id ?? ""
        }
        initialXFactor={
          savedSelections.find((selection) => selection.role === "X_FACTOR")
            ?.player_id ?? ""
        }
      />
    </main>
  );
}
