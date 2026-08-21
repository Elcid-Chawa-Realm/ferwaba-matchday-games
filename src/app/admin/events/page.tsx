import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { EventManager } from "@/components/admin/EventManager";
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
            <p className="text-sm font-black uppercase tracking-wide text-court-electric">
              Matchday Events
            </p>
            <h1 className="mt-2 text-4xl font-black">Events</h1>
          </div>
          <Link
            href="/admin/events/new"
            className="inline-flex items-center gap-2 rounded bg-court-electric px-4 py-3 font-black text-court-night"
          >
            <CalendarPlus size={18} />
            New Event
          </Link>
        </div>
        <EventManager events={events} />
      </section>
    </main>
  );
}
