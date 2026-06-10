"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Loader2 } from "lucide-react";

export function JoinClient({ eventCode }: { eventCode: string }) {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const deviceId = localStorage.getItem("gameday_device_id") || crypto.randomUUID();
    localStorage.setItem("gameday_device_id", deviceId);

    const response = await fetch("/api/fans/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventCode, nickname, deviceId }),
    });

    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(payload.error || "Could not join this event.");
      return;
    }

    localStorage.setItem(`gameday_fan_${payload.eventId}`, payload.fanId);
    localStorage.setItem("gameday_nickname", payload.nickname);
    router.push(`/event/${payload.eventId}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="rounded border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-court-electric">
          <BadgeCheck size={16} />
          Event code {eventCode}
        </div>
        <label className="mt-4 block text-sm text-white/70" htmlFor="nickname">
          Nickname
        </label>
        <input
          id="nickname"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          placeholder="KigaliHooper"
          minLength={2}
          maxLength={24}
          className="mt-2 w-full rounded border border-white/10 bg-court-night px-4 py-3 text-base outline-none ring-court-electric/40 transition focus:ring-4"
          required
        />
      </div>

      {error ? <p className="text-sm text-court-fire">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <ArrowRight size={18} />}
        Join GameDay
      </button>
    </form>
  );
}
