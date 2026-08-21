"use client";

import { useMemo, useState } from "react";

type Player = {
  id: string;
  name: string;
  jersey: string | null;
  team_id: string;
  team: { name: string } | null;
};
type Pick = { playerId: string; role: "NORMAL" | "CAPTAIN" | "X_FACTOR" };

export default function TeamBuilder({
  roundId,
  players,
  initialName = "",
  initialSelected = [],
  initialCaptain = "",
  initialXFactor = "",
}: {
  roundId: string;
  players: Player[];
  initialName?: string;
  initialSelected?: string[];
  initialCaptain?: string;
  initialXFactor?: string;
}) {
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [captain, setCaptain] = useState(initialCaptain);
  const [xFactor, setXFactor] = useState(initialXFactor);
  const [displayName, setDisplayName] = useState(initialName);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const teamCounts = useMemo(
    () =>
      selected.reduce<Record<string, number>>((a, id) => {
        const p = players.find((x) => x.id === id);
        if (p) a[p.team_id] = (a[p.team_id] ?? 0) + 1;
        return a;
      }, {}),
    [selected, players],
  );

  function roleFor(playerId: string) {
    if (captain === playerId) return "CAPTAIN";
    if (xFactor === playerId) return "X-FACTOR";
    return "STARTER";
  }

  function toggle(player: Player) {
    setMessage("");
    if (selected.includes(player.id)) {
      setSelected(selected.filter((id) => id !== player.id));
      if (captain === player.id) setCaptain("");
      if (xFactor === player.id) setXFactor("");
      return;
    }
    if (selected.length >= 5)
      return setMessage("You can only select five players.");
    if ((teamCounts[player.team_id] ?? 0) >= 3)
      return setMessage("Maximum three players from one team.");
    setSelected([...selected, player.id]);
  }

  async function save() {
    if (selected.length !== 5 || !captain || !xFactor || captain === xFactor)
      return setMessage(
        "Select 5 players, one Captain and a different X-Factor.",
      );
    setSaving(true);
    setMessage("");
    const picks: Pick[] = selected.map((playerId) => ({
      playerId,
      role:
        playerId === captain
          ? "CAPTAIN"
          : playerId === xFactor
            ? "X_FACTOR"
            : "NORMAL",
    }));
    const res = await fetch("/api/fantasy/entry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ roundId, displayName, players: picks }),
    });
    const json = await res.json();
    setSaving(false);
    setMessage(
      res.ok
        ? "Team saved. Good luck! 🏀"
        : (json.error ?? "Could not save team."),
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium">Leaderboard name</label>
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="mt-1 w-full rounded-xl border px-3 py-2"
          placeholder="Your display name"
        />
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)] lg:items-start">
        <div className="relative aspect-[4/3] min-h-[22rem] overflow-hidden rounded-[2rem] border-4 border-orange-200/70 bg-orange-700 shadow-2xl">
          <div className="absolute inset-x-1/2 top-0 h-24 w-48 -translate-x-1/2 rounded-b-full border-x-4 border-b-4 border-orange-200/70" />
          <div className="absolute inset-x-1/2 top-0 h-2/3 w-2/3 -translate-x-1/2 border-x-4 border-orange-200/70" />
          <div className="absolute inset-x-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-orange-200/70" />
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs font-black uppercase tracking-[0.3em] text-orange-100/70">
            Your starting five
          </div>
          {Array.from({ length: 5 }, (_, index) => {
            const playerId = selected[index];
            const player = players.find((p) => p.id === playerId);
            const positions = [
              "left-1/2 top-5",
              "left-[18%] top-[34%]",
              "right-[18%] top-[34%]",
              "left-[30%] bottom-[18%]",
              "right-[30%] bottom-[18%]",
            ];
            return (
              <div
                key={playerId ?? `empty-${index}`}
                className={`absolute ${positions[index]} -translate-x-1/2`}
              >
                {player ? (
                  <button
                    type="button"
                    onClick={() => toggle(player)}
                    className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-white bg-court-night text-center shadow-lg transition hover:scale-105"
                    title="Remove player"
                  >
                    <span className="max-w-14 truncate px-1 text-[10px] font-black">
                      {player.name}
                    </span>
                    <span className="text-[9px] text-court-electric">
                      {roleFor(player.id)}
                    </span>
                  </button>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-orange-100/60 text-xl text-orange-100/70">
                    +
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {players.map((p) => {
            const chosen = selected.includes(p.id);
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => toggle(p)}
                className={`rounded-2xl border p-4 text-left transition hover:border-court-electric/60 ${chosen ? "border-court-electric bg-court-electric/10 ring-2 ring-court-electric/40" : "border-white/10 bg-white/[0.03]"}`}
              >
                <div className="font-bold">{p.name}</div>
                <div className="text-sm opacity-70">
                  {p.team?.name}
                  {p.jersey ? ` · #${p.jersey}` : ""}
                </div>
                {chosen && (
                  <div className="mt-2 text-xs font-black uppercase text-court-electric">
                    {roleFor(p.id)} · click to remove
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {selected.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            ⭐ Captain ×2
            <select
              value={captain}
              onChange={(e) => setCaptain(e.target.value)}
              className="mt-1 w-full rounded-xl border px-3 py-2"
            >
              <option value="">Select</option>
              {selected
                .filter((id) => id !== xFactor)
                .map((id) => (
                  <option key={id} value={id}>
                    {players.find((p) => p.id === id)?.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            🔥 X-Factor ×1.5
            <select
              value={xFactor}
              onChange={(e) => setXFactor(e.target.value)}
              className="mt-1 w-full rounded-xl border px-3 py-2"
            >
              <option value="">Select</option>
              {selected
                .filter((id) => id !== captain)
                .map((id) => (
                  <option key={id} value={id}>
                    {players.find((p) => p.id === id)?.name}
                  </option>
                ))}
            </select>
          </label>
        </div>
      )}
      <button
        onClick={save}
        disabled={saving}
        className="w-full rounded-xl bg-black px-5 py-3 font-bold text-white disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save My Fantasy Five"}
      </button>
      {message && <p className="text-sm font-medium">{message}</p>}
    </div>
  );
}
