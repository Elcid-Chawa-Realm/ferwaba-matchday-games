import { LeaderboardEntry } from "@/types/gameday";

export function BroadcastLeaderboard({ title, entries }: { title: string; entries: LeaderboardEntry[] }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-12">
      <section className="w-full max-w-6xl">
        <p className="text-2xl font-black uppercase tracking-wide text-court-electric">Digital Realm GameDay Arena</p>
        <h1 className="mt-4 text-7xl font-black">{title}</h1>
        <div className="mt-10 grid gap-4">
          {entries.slice(0, 10).map((entry, index) => (
            <div key={entry.fanId} className="grid grid-cols-[6rem_1fr_10rem] items-center rounded border border-white/10 bg-white/[0.06] px-8 py-5">
              <span className="text-5xl font-black text-court-gold">{index + 1}</span>
              <span className="text-4xl font-black">{entry.nickname}</span>
              <span className="text-right text-4xl font-black text-court-electric">{entry.score}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
