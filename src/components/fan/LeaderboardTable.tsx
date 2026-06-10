import { LeaderboardEntry } from "@/types/gameday";

export function LeaderboardTable({
  entries,
  emptyMessage = "No scores yet. Once fans play, the leaderboard will update here.",
}: {
  entries: LeaderboardEntry[];
  emptyMessage?: string;
}) {
  if (!entries.length) {
    return (
      <div className="rounded border border-white/10 bg-white/[0.04] p-6 text-center">
        <p className="text-xl font-black text-court-electric">Waiting for the first score</p>
        <p className="mt-2 text-sm leading-6 text-white/60">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded border border-white/10 bg-white/[0.04]">
      {entries.map((entry, index) => (
        <div key={`${entry.module}-${entry.fanId}`} className="grid grid-cols-[3rem_1fr_5rem] items-center border-b border-white/10 px-4 py-4 last:border-b-0">
          <div className="text-xl font-black text-court-gold">{index + 1}</div>
          <div>
            <div className="font-black">{entry.nickname}</div>
            <div className="text-xs uppercase tracking-wide text-white/45">{entry.module.replace("_", " ")}</div>
          </div>
          <div className="text-right text-lg font-black text-court-electric">{entry.score}</div>
        </div>
      ))}
    </div>
  );
}
