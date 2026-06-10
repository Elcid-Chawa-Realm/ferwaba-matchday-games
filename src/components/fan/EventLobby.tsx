import { BarChart3, CircleDot, Crown, HelpCircle, MapPin, Trophy, Vote } from "lucide-react";
import { GameEvent, LeaderboardEntry } from "@/types/gameday";
import { formatDateTime } from "@/lib/utils";
import { ModuleCard } from "./ModuleCard";

export function EventLobby({ event, leaders }: { event: GameEvent; leaders: LeaderboardEntry[] }) {
  const base = `/event/${event.id}`;

  return (
    <main className="safe-area court-lines min-h-screen pb-8">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 pt-5">
        <div className="rounded border border-white/10 bg-court-ink/80 p-5">
          <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="rounded-full bg-court-fire px-3 py-1 font-black text-white">LIVE</span>
            <span>{formatDateTime(event.startTime)}</span>
            <span className="flex items-center gap-1"><MapPin size={14} /> {event.venue}</span>
          </div>
          <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">{event.homeTeam} vs {event.awayTeam}</h1>
          <p className="mt-3 text-white/70">{event.title} powered by {event.sponsorName}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ModuleCard title="Beat the Buzzer" description="Score as many baskets as possible in 30 seconds." status="Open" href={`${base}/beat-the-buzzer`} icon={CircleDot} />
          <ModuleCard title="Fan Prediction Arena" description="Call the match moments before they happen." status="Open" href={`${base}/predictions`} icon={BarChart3} accent="text-court-sky" />
          <ModuleCard title="Fan MVP Voting" description="Pick the player who owned the GameDay moment." status="Live" href={`${base}/vote`} icon={Vote} accent="text-court-gold" />
          <ModuleCard title="Halftime Trivia Battle" description="Answer fast basketball questions during the break." status="Ready" href={`${base}/trivia`} icon={HelpCircle} accent="text-court-fire" />
          <ModuleCard title="Arena Quest" description="Scan QR missions around the venue and sponsor zones." status="Open" href={`${base}/quest`} icon={Crown} accent="text-court-sky" />
          <ModuleCard title="Leaderboard" description="See who is climbing the live GameDay rankings." status="Live" href={`${base}/leaderboard`} icon={Trophy} accent="text-court-gold" />
        </div>

        <section className="rounded border border-white/10 bg-white/[0.04] p-5">
          <h2 className="text-lg font-black">Top Fans</h2>
          <div className="mt-4 space-y-3">
            {leaders.slice(0, 3).map((entry, index) => (
              <div key={entry.fanId} className="flex items-center justify-between rounded bg-court-night/80 px-4 py-3">
                <span className="font-bold">{index + 1}. {entry.nickname}</span>
                <span className="text-court-electric">{entry.score} pts</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
