"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock, Loader2, Wand2 } from "lucide-react";
import Link from "next/link";

function slugPart(value: string) {
  const words = value
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "TEAM";
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function localDateCode(value: string) {
  if (!value) return "DATE";
  const [date] = value.split("T");
  return date.replaceAll("-", "");
}

function toApiDateTime(value: string) {
  return new Date(value).toISOString();
}

export function EventCreateForm() {
  const router = useRouter();
  const [homeTeam, setHomeTeam] = useState("REG BBC");
  const [awayTeam, setAwayTeam] = useState("Patriots BBC");
  const [venue, setVenue] = useState("BK Arena");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(120);
  const [eventCode, setEventCode] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "live">("draft");
  const [sponsorName, setSponsorName] = useState("Digital Realm Entertainment");
  const [broadcastPartner, setBroadcastPartner] = useState("Okapi Sports Network");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const generatedCode = useMemo(() => {
    return `${slugPart(homeTeam)}-${slugPart(awayTeam)}-${localDateCode(startTime)}`;
  }, [awayTeam, homeTeam, startTime]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const response = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${homeTeam} vs ${awayTeam}`,
        code: eventCode || generatedCode,
        venue,
        homeTeam,
        awayTeam,
        startTime: toApiDateTime(startTime),
        estimatedDurationMinutes: duration,
        status,
        sponsorName,
        broadcastPartner,
      }),
    });

    const payload = await response.json();
    setLoading(false);

    if (!response.ok) {
      setMessage(payload.error || "Could not create event.");
      return;
    }

    router.push(`/admin/events/${payload.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-white/60">
        <ArrowLeft size={16} />
        Dashboard
      </Link>

      <div>
        <p className="text-sm font-black uppercase tracking-wide text-court-electric">Matchday Setup</p>
        <h1 className="mt-3 text-4xl font-black">Create Event</h1>
        <p className="mt-3 text-white/65">Create one event per game so fans, QR screens, and leaderboards stay attached to the correct encounter.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Home team">
          <input value={homeTeam} onChange={(event) => setHomeTeam(event.target.value)} required className="input" />
        </Field>
        <Field label="Away team">
          <input value={awayTeam} onChange={(event) => setAwayTeam(event.target.value)} required className="input" />
        </Field>
      </div>

      <Field label="Venue">
        <input value={venue} onChange={(event) => setVenue(event.target.value)} required className="input" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Field label="Tipoff time">
          <input
            type="datetime-local"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Duration minutes">
          <input
            type="number"
            min={30}
            max={360}
            step={5}
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            required
            className="input"
          />
        </Field>
      </div>

      <div className="rounded border border-white/10 bg-court-night/70 p-4">
        <div className="flex items-center justify-between gap-3">
          <label className="w-full text-sm text-white/65">
            Event code
            <input value={eventCode || generatedCode} onChange={(event) => setEventCode(event.target.value.toUpperCase())} className="input mt-2" />
          </label>
          <button
            type="button"
            onClick={() => setEventCode(generatedCode)}
            className="mt-6 rounded border border-white/10 p-3 text-court-electric"
            aria-label="Generate event code"
            title="Generate event code"
          >
            <Wand2 size={20} />
          </button>
        </div>
        <p className="mt-3 text-xs text-white/45">Fans will join with `/join/{eventCode || generatedCode}` and broadcast can show the matching QR.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Status">
          <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="input">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="live">Live</option>
          </select>
        </Field>
        <Field label="Sponsor">
          <input value={sponsorName} onChange={(event) => setSponsorName(event.target.value)} className="input" />
        </Field>
        <Field label="Broadcast partner">
          <input value={broadcastPartner} onChange={(event) => setBroadcastPartner(event.target.value)} className="input" />
        </Field>
      </div>

      {message ? <p className="rounded border border-court-fire/30 bg-court-fire/10 p-3 text-sm text-court-fire">{message}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <CalendarClock size={18} />}
        Create Matchday Event
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-white/65">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
