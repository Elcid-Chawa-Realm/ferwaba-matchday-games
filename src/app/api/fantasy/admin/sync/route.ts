import { NextRequest, NextResponse } from "next/server";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveStats, normalizeLiveStats } from "@/lib/fantasy/livestats";

export async function POST(req: NextRequest) {
  try {
    await assertFantasyAdmin(req);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  const form = await req.formData();
  const gameId = String(form.get("gameId"));
  const jsonFile = form.get("jsonFile") as File | null;
  const { data: game } = await admin
    .from("fantasy_games")
    .select("*")
    .eq("id", gameId)
    .single();
  if (!game)
    return NextResponse.json({ error: "Game not found" }, { status: 404 });

  const normalized =
    jsonFile && jsonFile.size > 0
      ? normalizeLiveStats(
          JSON.parse(await jsonFile.text()),
          game.external_game_id,
        )
      : await fetchLiveStats(game.livestats_url || game.external_game_id);

  await admin
    .from("fantasy_stats_imports")
    .insert({ game_id: gameId, raw_payload: normalized.raw });
  const { data: players } = await admin
    .from("fantasy_players")
    .select("id,external_id")
    .eq("competition_id", game.competition_id);
  const map = new Map((players ?? []).map((p) => [p.external_id, p.id]));

  for (const st of normalized.stats) {
    const playerId = map.get(st.playerExternalId);
    if (!playerId) continue;
    const { playerExternalId: _external, ...dbStat } = st;
    await admin
      .from("fantasy_player_game_stats")
      .upsert(
        { game_id: gameId, player_id: playerId, ...dbStat },
        { onConflict: "game_id,player_id" },
      );
  }
  await admin
    .from("fantasy_games")
    .update({ status: "final" })
    .eq("id", gameId);
  return NextResponse.json({ ok: true, stats: normalized.stats.length });
}
