import { LeaderboardEntry } from "@/types/gameday";

export function BroadcastLeaderboard({ title, entries }: { title: string; entries: LeaderboardEntry[] }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-12">
      <section className="w-full max-w-6xl">
        <p className="text-2xl font-black uppercase tracking-wide text-court-electric">Digital Realm GameDay Arena</p>
        <h1 className="mt-4 text-7xl font-black">{title}</h1>
        <div className="mt-10 grid gap-4">
          {entries.length ? (
            entries.slice(0, 10).map((entry, index) => (
              <div key={entry.fanId} className="grid grid-cols-[6rem_1fr_10rem] items-center rounded border border-white/10 bg-white/[0.06] px-8 py-5">
                <span className="text-5xl font-black text-court-gold">{index + 1}</span>
                <span className="text-4xl font-black">{entry.nickname}</span>
                <span className="text-right text-4xl font-black text-court-electric">{entry.score}</span>
              </div>
            ))
          ) : (
            <div className="rounded border border-white/10 bg-white/[0.06] p-12 text-center">
              <p className="text-5xl font-black text-court-electric">Waiting for players</p>
              <p className="mt-5 text-2xl text-white/60">Scores will appear here as soon as fans play Beat the Buzzer.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
