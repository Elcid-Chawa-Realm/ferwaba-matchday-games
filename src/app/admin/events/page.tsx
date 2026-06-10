import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { data } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await data.getEvents();

  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-court-electric">Matchday Events</p>
            <h1 className="mt-2 text-4xl font-black">Events</h1>
          </div>
          <Link href="/admin/events/new" className="inline-flex items-center gap-2 rounded bg-court-electric px-4 py-3 font-black text-court-night">
            <CalendarPlus size={18} />
            New Event
          </Link>
        </div>
        <div className="mt-6 space-y-3">
          {events.map((event) => (
            <Link key={event.id} href={`/admin/events/${event.id}`} className="block rounded border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-black">{event.title}</h2>
                  <p className="text-sm text-white/65">{event.code} | {event.venue} | {formatDateTime(event.startTime)}</p>
                </div>
                <span className="rounded-full bg-court-fire px-3 py-1 text-xs font-black uppercase">{event.status}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
