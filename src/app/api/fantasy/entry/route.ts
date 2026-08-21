import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { FANTASY_RULES } from '@/lib/fantasy/config';
import { multiplierForRole } from '@/lib/fantasy/scoring';

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });

  const body = await req.json();
  const { roundId, displayName, players } = body as {
    roundId: string;
    displayName?: string;
    players: { playerId: string; role: 'NORMAL' | 'CAPTAIN' | 'X_FACTOR' }[];
  };

  if (!Array.isArray(players) || players.length !== FANTASY_RULES.rosterSize)
    return NextResponse.json({ error: 'Select exactly 5 players.' }, { status: 400 });
  if (new Set(players.map(p => p.playerId)).size !== 5)
    return NextResponse.json({ error: 'Players must be unique.' }, { status: 400 });
  if (players.filter(p => p.role === 'CAPTAIN').length !== 1 || players.filter(p => p.role === 'X_FACTOR').length !== 1)
    return NextResponse.json({ error: 'Choose exactly one Captain and one X-Factor.' }, { status: 400 });

  const { data: round } = await supabase.from('fantasy_rounds').select('id,locks_at,status,game:fantasy_games(competition_id)').eq('id', roundId).single();
  if (!round) return NextResponse.json({ error: 'Round not found.' }, { status: 404 });
  if (round.status !== 'open' || new Date(round.locks_at) <= new Date())
    return NextResponse.json({ error: 'Fantasy selections are locked.' }, { status: 423 });

  const ids = players.map(p => p.playerId);
  const { data: dbPlayers } = await supabase.from('fantasy_players').select('id,team_id,competition_id').in('id', ids);
  if (!dbPlayers || dbPlayers.length !== 5) return NextResponse.json({ error: 'Invalid player selection.' }, { status: 400 });
  const competitionId = (round.game as any)?.competition_id;
  if (dbPlayers.some(p => p.competition_id !== competitionId)) return NextResponse.json({ error: 'Player is outside this competition.' }, { status: 400 });
  const teamCounts = dbPlayers.reduce<Record<string, number>>((a, p) => ({ ...a, [p.team_id]: (a[p.team_id] ?? 0) + 1 }), {});
  if (Object.values(teamCounts).some(v => v > FANTASY_RULES.maxPerTeam)) return NextResponse.json({ error: 'Maximum 3 players from one team.' }, { status: 400 });

  const { data: entry, error: entryError } = await supabase.from('fantasy_entries').upsert({ round_id: roundId, user_id: user.id, display_name: displayName ?? user.user_metadata?.display_name ?? user.email ?? 'Fan', updated_at: new Date().toISOString() }, { onConflict: 'round_id,user_id' }).select('id').single();
  if (entryError || !entry) return NextResponse.json({ error: entryError?.message ?? 'Could not save entry.' }, { status: 400 });

  await supabase.from('fantasy_selections').delete().eq('entry_id', entry.id);
  const rows = players.map(p => ({ entry_id: entry.id, player_id: p.playerId, role: p.role, multiplier: multiplierForRole(p.role) }));
  const { error } = await supabase.from('fantasy_selections').insert(rows);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, entryId: entry.id });
}
