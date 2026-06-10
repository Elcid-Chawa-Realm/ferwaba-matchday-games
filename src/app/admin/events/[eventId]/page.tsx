import Link from "next/link";
import { Clock, ExternalLink, MapPin, QrCode } from "lucide-react";
import { TeamPlayerManager } from "@/components/admin/TeamPlayerManager";
import { data } from "@/lib/data";
import { store } from "@/lib/store";
import { appUrl, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await data.getEvent(eventId);
  if (!event) return null;
  const joinUrl = `${appUrl()}/join/${event.code}`;
  const broadcastQrUrl = `/display/${event.id}/qr`;

  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-5xl">
        <div className="rounded border border-white/10 bg-court-ink/90 p-5 shadow-glow">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-court-fire px-3 py-1 text-xs font-black uppercase">{event.status}</span>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-black uppercase text-court-electric">{event.code}</span>
          </div>
          <h1 className="mt-5 text-4xl font-black">{event.title}</h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/65">
            <span className="flex items-center gap-2"><MapPin size={16} /> {event.venue}</span>
            <span className="flex items-center gap-2"><Clock size={16} /> {formatDateTime(event.startTime)} | {event.estimatedDurationMinutes} min</span>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <InfoLink href={joinUrl} label="Fan join link" value={joinUrl} />
            <InfoLink href={broadcastQrUrl} label="Broadcast QR screen" value={broadcastQrUrl} />
          </div>
          <p className="mt-4 text-sm text-white/55">
            Join opens {event.joinOpensAt ? formatDateTime(event.joinOpensAt) : "30 minutes before tipoff"} and closes {event.joinClosesAt ? formatDateTime(event.joinClosesAt) : "after the game window"}.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Panel href={`/admin/events/${eventId}/analytics`} title="Analytics" />
          <Panel href={`/admin/events/${eventId}/ai`} title="AI Generator" />
          <Panel href={`/display/${eventId}/qr`} title="Broadcast QR" />
          <Panel href={`/display/${eventId}/leaderboard`} title="Leaderboard Display" />
          <Panel href={`/display/${eventId}/predictions`} title="Prediction Results" />
          <Panel href={`/display/${eventId}/mvp`} title="MVP Results" />
        </div>

        <TeamPlayerManager event={event} teams={store.getTeams()} players={store.getPlayers(event.id)} />
      </section>
    </main>
  );
}

function InfoLink({ href, label, value }: { href: string; label: string; value: string }) {
  return (
    <Link href={href} className="rounded border border-white/10 bg-court-night/70 p-4 hover:border-court-electric/50">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-black uppercase tracking-wide text-white/45">{label}</span>
        {label.includes("QR") ? <QrCode size={18} className="text-court-electric" /> : <ExternalLink size={18} className="text-court-electric" />}
      </div>
      <p className="mt-2 break-all text-sm font-bold text-white/75">{value}</p>
    </Link>
  );
}

function Panel({ href, title }: { href: string; title: string }) {
  return <Link href={href} className="rounded border border-white/10 bg-white/[0.04] p-5 text-xl font-black hover:border-court-electric/50">{title}</Link>;
}
