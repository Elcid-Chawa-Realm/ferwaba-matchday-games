import Link from "next/link";
import { ArrowRight, Monitor, QrCode, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <main className="safe-area court-lines min-h-screen">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-black uppercase tracking-wide text-court-electric">Digital Realm Entertainment</p>
          <h1 className="mt-5 text-5xl font-black leading-tight sm:text-7xl">GameDay Arena</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
            An interactive fan engagement layer for FERWABA basketball games and Okapi Sports Network broadcasts.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/join/DEMO2026" className="inline-flex items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night">
              <QrCode size={18} />
              Join Demo Event
            </Link>
            <Link href="/admin" className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black">
              <Shield size={18} />
              Admin Dashboard
            </Link>
            <Link href="/display/event_demo2026" className="inline-flex items-center justify-center gap-2 rounded border border-white/10 bg-white/[0.04] px-5 py-4 font-black">
              <Monitor size={18} />
              Broadcast
            </Link>
          </div>
        </div>
        <div className="mt-14 grid gap-3 sm:grid-cols-3">
          {["Play", "Predict", "Vote"].map((item) => (
            <div key={item} className="rounded border border-white/10 bg-court-ink/85 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black">{item}</h2>
                <ArrowRight className="text-court-electric" />
              </div>
              <p className="mt-3 text-sm leading-6 text-white/65">QR-first matchday participation for arena fans and YouTube viewers.</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
