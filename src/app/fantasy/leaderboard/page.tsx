import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function LeaderboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: publishedRounds } = await supabase.from('fantasy_rounds').select('id,name').eq('published', true).order('locks_at', { ascending: true });
  const roundIds = (publishedRounds ?? []).map(r => r.id);
  const { data: entries } = roundIds.length ? await supabase.from('fantasy_entries').select('round_id,user_id,display_name,total_score').in('round_id', roundIds) : { data: [] as any[] };
  const overall = new Map<string, { name: string; total: number; games: number }>();
  for (const e of entries ?? []) {
    const x = overall.get(e.user_id) ?? { name: e.display_name || 'Fan', total: 0, games: 0 };
    x.total += Number(e.total_score); x.games += 1; overall.set(e.user_id, x);
  }
  const ranked = [...overall.values()].sort((a,b) => b.total-a.total);
  return <main className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-black">🏆 Finals Leaderboard</h1><div className="mt-6 overflow-hidden rounded-2xl border"><table className="w-full"><thead><tr className="border-b text-left"><th className="p-3">#</th><th>Manager</th><th>Games</th><th className="pr-3 text-right">Points</th></tr></thead><tbody>{ranked.map((r,i)=><tr key={`${r.name}-${i}`} className="border-b last:border-0"><td className="p-3 font-bold">{i+1}</td><td>{r.name}</td><td>{r.games}</td><td className="pr-3 text-right font-bold">{r.total.toFixed(1)}</td></tr>)}</tbody></table></div></main>;
}
