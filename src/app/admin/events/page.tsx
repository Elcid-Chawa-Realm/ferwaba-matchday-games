import Link from "next/link";
import { store } from "@/lib/store";

export default function AdminEventsPage() {
  return (
    <main className="safe-area min-h-screen py-6">
      <section className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-black">Events</h1>
        <div className="mt-6 space-y-3">
          {store.events.map((event) => (
            <Link key={event.id} href={`/admin/events/${event.id}`} className="block rounded border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-black">{event.title}</h2>
                  <p className="text-sm text-white/65">{event.code} | {event.venue}</p>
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
