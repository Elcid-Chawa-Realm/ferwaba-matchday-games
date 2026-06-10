"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Map, QrCode } from "lucide-react";
import { QuestMission } from "@/types/gameday";

export function QuestClient({ eventId, missions }: { eventId: string; missions: QuestMission[] }) {
  const [qrCode, setQrCode] = useState(missions[0]?.qrCode || "");
  const [message, setMessage] = useState("");
  const fanId = useMemo(() => (typeof window === "undefined" ? "" : localStorage.getItem(`gameday_fan_${eventId}`) || ""), [eventId]);

  async function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/quest/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, fanId, qrCode }),
    });
    const payload = await response.json();
    setMessage(response.ok ? `${payload.mission.title}: ${payload.alreadyCompleted ? "already complete" : `+${payload.pointsAwarded} pts`}` : payload.error);
  }

  return (
    <div className="space-y-4">
      <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70"><ArrowLeft size={16} /> Lobby</Link>
      <form onSubmit={complete} className="rounded border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center gap-2 text-court-sky">
          <QrCode size={20} />
          <h1 className="text-xl font-black">Arena Quest Scanner</h1>
        </div>
        <label className="mt-4 block text-sm text-white/65" htmlFor="qrCode">Mission QR code</label>
        <input
          id="qrCode"
          value={qrCode}
          onChange={(event) => setQrCode(event.target.value)}
          className="mt-2 w-full rounded border border-white/10 bg-court-night px-4 py-3 outline-none ring-court-sky/40 focus:ring-4"
        />
        <button className="mt-4 w-full rounded bg-court-sky px-5 py-4 font-black text-court-night">Complete Mission</button>
        {message ? <p className="mt-4 rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm">{message}</p> : null}
      </form>
      <div className="grid gap-3">
        {missions.map((mission) => (
          <div key={mission.id} className="rounded border border-white/10 bg-court-night/70 p-4">
            <div className="flex items-start gap-3">
              <Map className="mt-1 text-court-gold" />
              <div>
                <h2 className="font-black">{mission.title}</h2>
                <p className="mt-1 text-sm text-white/65">{mission.description}</p>
                <p className="mt-2 text-xs font-black uppercase tracking-wide text-court-electric">{mission.points} pts | {mission.qrCode}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
