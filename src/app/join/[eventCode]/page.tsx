import Link from "next/link";
import { notFound } from "next/navigation";
import { JoinClient } from "@/components/fan/JoinClient";
import { data } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ eventCode: string }>;
}) {
  const { eventCode } = await params;
  const event = await data.getEventByCode(eventCode);
  if (!event) notFound();
  const joinState = data.getJoinState(event);

  return (
    <main className="safe-area court-lines flex min-h-screen items-center justify-center py-8">
      <section className="w-full max-w-md rounded border border-white/10 bg-court-ink/90 p-5 shadow-glow">
        <Link href="/" className="text-sm text-white/60">
          Digital Realm GameDay Arena
        </Link>
        <h1 className="mt-5 text-4xl font-black leading-tight">
          {event.title}
        </h1>
        <p className="mt-3 text-white/70">
          {event.homeTeam} vs {event.awayTeam} at {event.venue}
        </p>
        <div className="mt-4 rounded border border-white/10 bg-white/[0.04] p-3 text-sm text-white/65">
          <p>Tipoff: {formatDateTime(event.startTime)}</p>
          <p>
            Event code:{" "}
            <span className="font-black text-court-electric">{event.code}</span>
          </p>
        </div>
        <div className="mt-6">
          {joinState.canJoin ? (
            <JoinClient eventCode={eventCode} eventId={event.id} />
          ) : (
            <div className="rounded border border-court-gold/30 bg-court-gold/10 p-4">
              <p className="font-black text-court-gold">Not open yet</p>
              <p className="mt-2 text-sm text-white/70">{joinState.reason}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
