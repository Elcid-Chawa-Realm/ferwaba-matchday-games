import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LeaderboardTable } from "@/components/fan/LeaderboardTable";
import { data } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const entries = await data.getLeaderboard(eventId, "overall");

  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-2xl">
        <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70"><ArrowLeft size={16} /> Lobby</Link>
        <h1 className="mt-5 text-4xl font-black">GameDay Leaderboard</h1>
        <p className="mt-2 text-white/65">Overall score combines Beat the Buzzer, predictions, trivia, and quest points.</p>
        <div className="mt-6">
          <LeaderboardTable
            entries={entries}
            emptyMessage="This event is ready, but nobody has posted a score yet. Play Beat the Buzzer to claim the first spot."
          />
        </div>
        {!entries.length ? (
          <Link href={`/event/${eventId}/beat-the-buzzer`} className="mt-4 inline-flex w-full items-center justify-center rounded bg-court-electric px-5 py-4 font-black text-court-night">
            Play Beat the Buzzer
          </Link>
        ) : null}
      </section>
    </main>
  );
}
