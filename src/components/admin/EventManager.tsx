"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GameEvent, EventStatus } from "@/types/gameday";

const statuses: EventStatus[] = [
  "draft",
  "published",
  "live",
  "completed",
  "archived",
];

export function EventManager({ events }: { events: GameEvent[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function update(event: GameEvent, form: HTMLFormElement) {
    setBusy(true);
    setMessage("");
    const values = new FormData(form);
    const payload = {
      title: String(values.get("title")),
      code: String(values.get("code")),
      venue: String(values.get("venue")),
      homeTeam: String(values.get("homeTeam")),
      awayTeam: String(values.get("awayTeam")),
      startTime: new Date(String(values.get("startTime"))).toISOString(),
      estimatedDurationMinutes: Number(values.get("duration")),
      status: String(values.get("status")),
    };
    const response = await fetch(`/api/admin/events/${event.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    setBusy(false);
    if (!response.ok)
      return setMessage(result.error ?? "Could not update event.");
    setEditing(null);
    setMessage("Event updated.");
    router.refresh();
  }

  async function remove(event: GameEvent) {
    if (!window.confirm(`Delete ${event.title}? This cannot be undone.`))
      return;
    setBusy(true);
    const response = await fetch(`/api/admin/events/${event.id}`, {
      method: "DELETE",
    });
    const result = await response.json();
    setBusy(false);
    if (!response.ok)
      return setMessage(result.error ?? "Could not delete event.");
    setMessage("Event deleted.");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-3">
      {message && (
        <p className="rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm text-court-electric">
          {message}
        </p>
      )}
      {events.map((event) =>
        editing === event.id ? (
          <form
            key={event.id}
            onSubmit={(e) => {
              e.preventDefault();
              update(event, e.currentTarget);
            }}
            className="rounded border border-court-electric/40 bg-court-ink/90 p-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="title"
                defaultValue={event.title}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Event title"
                required
              />
              <input
                name="code"
                defaultValue={event.code}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Event code"
                required
              />
              <input
                name="venue"
                defaultValue={event.venue}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Venue"
                required
              />
              <input
                name="duration"
                type="number"
                min="30"
                max="360"
                defaultValue={event.estimatedDurationMinutes}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Duration"
                required
              />
              <input
                name="homeTeam"
                defaultValue={event.homeTeam}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Home team"
                required
              />
              <input
                name="awayTeam"
                defaultValue={event.awayTeam}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                placeholder="Away team"
                required
              />
              <input
                name="startTime"
                type="datetime-local"
                defaultValue={new Date(event.startTime)
                  .toISOString()
                  .slice(0, 16)}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
                required
              />
              <select
                name="status"
                defaultValue={event.status}
                className="rounded border border-white/10 bg-court-night px-3 py-2"
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                disabled={busy}
                className="rounded bg-court-electric px-4 py-2 font-black text-court-night"
              >
                Save changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded border border-white/10 px-4 py-2 font-bold"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div
            key={event.id}
            className="rounded border border-white/10 bg-white/[0.04] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-black">{event.title}</h2>
                <p className="text-sm text-white/65">
                  {event.code} | {event.venue} |{" "}
                  {new Date(event.startTime).toLocaleString()}
                </p>
              </div>
              <span className="rounded-full bg-court-fire px-3 py-1 text-xs font-black uppercase">
                {event.status}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/admin/events/${event.id}`}
                className="rounded border border-white/10 px-3 py-2 text-sm font-bold"
              >
                Open details
              </Link>
              <button
                type="button"
                onClick={() => setEditing(event.id)}
                className="rounded border border-white/10 px-3 py-2 text-sm font-bold"
              >
                Edit event
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => remove(event)}
                className="rounded border border-red-400/30 px-3 py-2 text-sm font-bold text-red-300"
              >
                Delete
              </button>
            </div>
          </div>
        ),
      )}
    </div>
  );
}
