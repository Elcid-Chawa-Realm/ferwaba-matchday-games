import Link from "next/link";
import { ArrowRight, Monitor, QrCode, Shield } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isFantasyAdmin } from "@/lib/fantasy/admin";
import { EventCodeForm } from "@/components/fan/EventCodeForm";
import { data } from "@/lib/data";

export default async function HomePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAdmin = Boolean(user && (await isFantasyAdmin(user.id)));
  const liveEvents = (await data.getEvents()).filter(
    (event) => event.status === "live" && data.getJoinState(event).canJoin,
  );

  return (
    <main className="safe-area court-lines min-h-screen">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-black uppercase tracking-wide text-court-electric">
            Digital Realm Entertainment
          </p>
          <h1 className="mt-5 text-5xl font-black leading-tight sm:text-7xl">
            GameDay Arena
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
            An interactive fan engagement layer for FERWABA basketball games and
            Okapi Sports Network broadcasts.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {user ? (
              <>
                <Link
                  href="/fantasy"
                  className="inline-flex items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night"
                >
                  Play Fantasy Game
                </Link>
                {isAdmin && (
                  <>
                    <Link
                      href="/admin"
                      className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black"
                    >
                      <Shield size={18} />
                      Admin Dashboard
                    </Link>
                    <Link
                      href="/display/event_demo2026"
                      className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black"
                    >
                      <Monitor size={18} />
                      Broadcast
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center justify-center rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black"
                >
                  Sign in to play
                </Link>
                <Link
                  href="/join/DEMO2026"
                  className="inline-flex items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night"
                >
                  <QrCode size={18} />
                  Join Demo Event
                </Link>
                <Link
                  href="/admin"
                  className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black"
                >
                  <Shield size={18} />
                  Admin Dashboard
                </Link>
                <Link
                  href="/display/event_demo2026"
                  className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black"
                >
                  <Monitor size={18} />
                  Broadcast
                </Link>
              </>
            )}
          </div>
          <div className="mt-6 max-w-xl rounded border border-white/10 bg-court-ink/80 p-4">
            <p className="mb-3 text-sm font-black uppercase tracking-wide text-white/60">
              Have an event code?
            </p>
            <EventCodeForm />
          </div>
          {liveEvents.length > 0 && (
            <section className="mt-8 max-w-2xl">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-court-fire" />
                <h2 className="text-sm font-black uppercase tracking-wide text-white/70">
                  Live events
                </h2>
              </div>
              <div className="grid gap-3">
                {liveEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/join/${event.code}`}
                    className="flex items-center justify-between rounded border border-white/10 bg-court-ink/85 p-4 hover:border-court-electric/60"
                  >
                    <span>
                      <span className="block font-black">{event.title}</span>
                      <span className="text-sm text-white/60">
                        {event.homeTeam} vs {event.awayTeam}
                      </span>
                    </span>
                    <span className="text-sm font-black text-court-electric">
                      Join event →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
        <div className="mt-14 grid gap-3 sm:grid-cols-3">
          {["Play", "Predict", "Vote"].map((item) => (
            <div
              key={item}
              className="rounded border border-white/10 bg-court-ink/85 p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black">{item}</h2>
                <ArrowRight className="text-court-electric" />
              </div>
              <p className="mt-3 text-sm leading-6 text-white/65">
                QR-first matchday participation for arena fans and YouTube
                viewers.
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
