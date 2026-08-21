import Link from 'next/link';
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function FantasyHome() {
  const supabase = await createServerSupabaseClient();
  const { data: rounds } = await supabase
    .from('fantasy_rounds')
    .select('id,name,locks_at,status,published,game:fantasy_games(name,starts_at,home:fantasy_teams!fantasy_games_home_team_id_fkey(name),away:fantasy_teams!fantasy_games_away_team_id_fkey(name))')
    .order('locks_at', { ascending: true });
  const active = (rounds ?? []).find(r => r.status === 'open' && new Date(r.locks_at) > new Date()) ?? rounds?.[0];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-widest">Pilot Edition</p>
      <h1 className="mt-2 text-4xl font-black">RBL Finals Fantasy 🏀</h1>
      <p className="mt-3 max-w-2xl text-base opacity-80">Pick five players, choose your Captain and X-Factor, then earn points from their real game performance.</p>
      {active ? (
        <div className="mt-8 rounded-3xl border p-6">
          <div className="text-sm opacity-70">{active.name}</div>
          <h2 className="mt-1 text-2xl font-bold">{(active.game as any)?.home?.name ?? 'Home'} vs {(active.game as any)?.away?.name ?? 'Away'}</h2>
          <p className="mt-2 text-sm">Locks: {new Date(active.locks_at).toLocaleString()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/fantasy/play?round=${active.id}`} className="rounded-xl bg-black px-5 py-3 font-semibold text-white">Build My Team</Link>
            <Link href="/fantasy/leaderboard" className="rounded-xl border px-5 py-3 font-semibold">Leaderboard</Link>
          </div>
        </div>
      ) : <p className="mt-8">No fantasy round has been configured yet.</p>}
    </main>
  );
}
