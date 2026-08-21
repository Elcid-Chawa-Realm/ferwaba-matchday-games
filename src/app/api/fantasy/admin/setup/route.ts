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
  const competitionName = String(
    form.get("competitionName") ?? "RBL Finals 2026",
  );
  const competitionSlug = String(
    form.get("competitionSlug") ?? "rbl-finals-2026",
  );
  const gameName = String(form.get("gameName") ?? "Finals Game");
  const startsAt = String(form.get("startsAt"));
  const locksAt = String(form.get("locksAt") ?? startsAt);
  const livestatsUrl = String(form.get("livestatsUrl") ?? "");
  const jsonFile = form.get("jsonFile") as File | null;

  const normalized =
    jsonFile && jsonFile.size > 0
      ? normalizeLiveStats(
          JSON.parse(await jsonFile.text()),
          livestatsUrl || "manual",
        )
      : await fetchLiveStats(livestatsUrl);

  const { data: competition, error: ce } = await admin
    .from("fantasy_competitions")
    .upsert(
      { name: competitionName, slug: competitionSlug, status: "active" },
      { onConflict: "slug" },
    )
    .select()
    .single();
  if (ce) throw ce;

  const teamMap = new Map<string, string>();
  for (const p of normalized.players) {
    if (teamMap.has(p.teamExternalId)) continue;
    const { data: team, error } = await admin
      .from("fantasy_teams")
      .upsert(
        {
          competition_id: competition.id,
          external_id: p.teamExternalId,
          name: p.teamName,
        },
        { onConflict: "competition_id,external_id" },
      )
      .select()
      .single();
    if (error) throw error;
    teamMap.set(p.teamExternalId, team.id);
  }

  for (const p of normalized.players) {
    await admin.from("fantasy_players").upsert(
      {
        competition_id: competition.id,
        team_id: teamMap.get(p.teamExternalId),
        external_id: p.externalId,
        name: p.name,
        jersey: p.jersey,
        active: true,
      },
      { onConflict: "competition_id,external_id" },
    );
  }

  const uniqueTeams = [...teamMap.values()];
  const { data: game, error: ge } = await admin
    .from("fantasy_games")
    .upsert(
      {
        competition_id: competition.id,
        external_game_id: normalized.gameExternalId,
        livestats_url: livestatsUrl || null,
        home_team_id: uniqueTeams[0] ?? null,
        away_team_id: uniqueTeams[1] ?? null,
        name: gameName,
        starts_at: startsAt,
        status: "scheduled",
      },
      { onConflict: "competition_id,external_game_id" },
    )
    .select()
    .single();
  if (ge) throw ge;

  const { data: round, error: re } = await admin
    .from("fantasy_rounds")
    .upsert(
      {
        game_id: game.id,
        name: gameName,
        locks_at: locksAt,
        status: "open",
        published: false,
      },
      { onConflict: "game_id" },
    )
    .select()
    .single();
  if (re) throw re;

  return NextResponse.json({
    ok: true,
    competition,
    game,
    round,
    players: normalized.players.length,
  });
}
