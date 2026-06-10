import { QrCode } from "lucide-react";
import { GameEvent } from "@/types/gameday";

export function QRDisplay({ event, qrDataUrl, joinUrl }: { event: GameEvent; qrDataUrl: string; joinUrl: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-10">
      <section className="grid w-full max-w-7xl grid-cols-[1fr_30rem] items-center gap-12">
        <div>
          <p className="text-2xl font-black uppercase tracking-wide text-court-electric">Digital Realm GameDay Arena</p>
          <h1 className="mt-6 text-8xl font-black leading-none">Scan to Play</h1>
          <p className="mt-6 text-4xl font-black text-white/85">{event.homeTeam} vs {event.awayTeam}</p>
          <p className="mt-4 text-2xl text-white/62">{event.venue}</p>
          <p className="mt-12 text-xl text-white/55">Powered by Digital Realm Entertainment | FERWABA | Okapi Sports Network</p>
        </div>
        <div className="rounded border border-white/10 bg-white p-5">
          {qrDataUrl ? <img src={qrDataUrl} alt="Join QR code" className="aspect-square w-full" /> : <QrCode className="h-80 w-80 text-court-night" />}
          <p className="mt-4 break-all text-center text-lg font-black text-court-night">{joinUrl}</p>
        </div>
      </section>
    </main>
  );
}
