import Link from "next/link";
import { notFound } from "next/navigation";
import { JoinClient } from "@/components/fan/JoinClient";
import { store } from "@/lib/store";

export default async function JoinPage({ params }: { params: Promise<{ eventCode: string }> }) {
  const { eventCode } = await params;
  const event = store.getEventByCode(eventCode);
  if (!event) notFound();

  return (
    <main className="safe-area court-lines flex min-h-screen items-center justify-center py-8">
      <section className="w-full max-w-md rounded border border-white/10 bg-court-ink/90 p-5 shadow-glow">
        <Link href="/" className="text-sm text-white/60">Digital Realm GameDay Arena</Link>
        <h1 className="mt-5 text-4xl font-black leading-tight">{event.title}</h1>
        <p className="mt-3 text-white/70">{event.homeTeam} vs {event.awayTeam} at {event.venue}</p>
        <div className="mt-6">
          <JoinClient eventCode={eventCode} />
        </div>
      </section>
    </main>
  );
}
