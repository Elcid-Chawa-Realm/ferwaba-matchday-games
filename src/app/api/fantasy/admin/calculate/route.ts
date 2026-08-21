import { NextRequest, NextResponse } from "next/server";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateEfficiency } from "@/lib/fantasy/scoring";

export async function POST(req: NextRequest) {
  try {
    await assertFantasyAdmin(req);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  const { roundId } = await req.json();
  const { data: round } = await admin
    .from("fantasy_rounds")
    .select("*,game:fantasy_games(id)")
    .eq("id", roundId)
    .single();
  if (!round)
    return NextResponse.json({ error: "Round not found" }, { status: 404 });
  const gameId = (round.game as any).id;
  const { data: stats } = await admin
    .from("fantasy_player_game_stats")
    .select("*")
    .eq("game_id", gameId);
  const scoreByPlayer = new Map(
    (stats ?? []).map((s) => [s.player_id, calculateEfficiency(s)]),
  );
  const { data: entries } = await admin
    .from("fantasy_entries")
    .select("id")
    .eq("round_id", roundId);

  for (const entry of entries ?? []) {
    const { data: selections } = await admin
      .from("fantasy_selections")
      .select("*")
      .eq("entry_id", entry.id);
    let total = 0;
    for (const sel of selections ?? []) {
      const base = scoreByPlayer.get(sel.player_id) ?? 0;
      const final = base * Number(sel.multiplier);
      total += final;
      await admin
        .from("fantasy_selections")
        .update({ fantasy_points: final })
        .eq("id", sel.id);
    }
    await admin
      .from("fantasy_entries")
      .update({ total_score: total, updated_at: new Date().toISOString() })
      .eq("id", entry.id);
  }
  return NextResponse.json({ ok: true, entries: entries?.length ?? 0 });
}
