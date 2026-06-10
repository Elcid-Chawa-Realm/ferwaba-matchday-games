import Link from "next/link";
import { store } from "@/lib/store";

export default async function AdminEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = store.getEvent(eventId);
  if (!event) return null;

  return (
    <main className="safe-area min-h-screen py-6">
      <section className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-black">{event.title}</h1>
        <p className="mt-2 text-white/65">{event.homeTeam} vs {event.awayTeam} | {event.venue}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Panel href={`/admin/events/${eventId}/analytics`} title="Analytics" />
          <Panel href={`/admin/events/${eventId}/ai`} title="AI Generator" />
          <Panel href={`/display/${eventId}/qr`} title="Broadcast QR" />
          <Panel href={`/display/${eventId}/leaderboard`} title="Leaderboard Display" />
          <Panel href={`/display/${eventId}/predictions`} title="Prediction Results" />
          <Panel href={`/display/${eventId}/mvp`} title="MVP Results" />
        </div>
      </section>
    </main>
  );
}

function Panel({ href, title }: { href: string; title: string }) {
  return <Link href={href} className="rounded border border-white/10 bg-white/[0.04] p-5 text-xl font-black hover:border-court-electric/50">{title}</Link>;
}
