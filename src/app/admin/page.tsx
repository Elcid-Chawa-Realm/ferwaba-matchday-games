import Link from "next/link";
import { BarChart3, Brain, CalendarPlus, Monitor } from "lucide-react";
import { data } from "@/lib/data";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [event] = await data.getEvents();
  const analytics = store.getAnalytics(event.id);

  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-black uppercase tracking-wide text-court-electric">
          Admin Dashboard
        </p>
        <h1 className="mt-3 text-4xl font-black">GameDay Control Center</h1>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AdminLink
            href="/admin/events/new"
            icon={CalendarPlus}
            label="New Event"
          />
          <AdminLink
            href={`/admin/events/${event.id}/analytics`}
            icon={BarChart3}
            label="Analytics"
          />
          <AdminLink
            href={`/admin/events/${event.id}/ai`}
            icon={Brain}
            label="AI Generator"
          />
          <AdminLink
            href={`/display/${event.id}`}
            icon={Monitor}
            label="Display Screens"
          />
          <AdminLink
            href="/fantasy/admin"
            icon={CalendarPlus}
            label="Fantasy Operations"
          />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Joined Fans" value={analytics.totalJoinedFans} />
          <Metric label="Beat Plays" value={analytics.totalBeatBuzzerPlays} />
          <Metric label="MVP Votes" value={analytics.totalMvpVotes} />
          <Metric label="Top Score" value={analytics.topBeatBuzzerScore} />
        </div>
      </section>
    </main>
  );
}

function AdminLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof BarChart3;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded border border-white/10 bg-white/[0.04] p-4 font-black hover:border-court-electric/50"
    >
      <Icon size={20} className="text-court-electric" />
      {label}
    </Link>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-white/10 bg-court-ink/85 p-5">
      <p className="text-sm text-white/55">{label}</p>
      <p className="mt-2 text-4xl font-black text-court-electric">{value}</p>
    </div>
  );
}
