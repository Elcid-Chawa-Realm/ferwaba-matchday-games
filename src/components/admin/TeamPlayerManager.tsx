"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, UsersRound } from "lucide-react";
import { GameEvent, Player, Team } from "@/types/gameday";

export function TeamPlayerManager({
  event,
  teams,
  players,
}: {
  event: GameEvent;
  teams: Team[];
  players: Player[];
}) {
  const router = useRouter();
  const [teamName, setTeamName] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [city, setCity] = useState("");
  const [teamId, setTeamId] = useState(teams[0]?.id || "");
  const [playerName, setPlayerName] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [position, setPosition] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState<"team" | "player" | null>(null);

  const eventTeams = useMemo(() => {
    const names = new Set([event.homeTeam.toLowerCase(), event.awayTeam.toLowerCase()]);
    return teams.filter((team) => names.has(team.name.toLowerCase()));
  }, [event.awayTeam, event.homeTeam, teams]);

  async function addTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading("team");
    setMessage("");

    const response = await fetch("/api/admin/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: teamName, shortCode, city }),
    });
    const payload = await response.json();
    setLoading(null);

    if (!response.ok) {
      setMessage(payload.error || "Could not add team.");
      return;
    }

    setTeamName("");
    setShortCode("");
    setCity("");
    setTeamId(payload.id);
    setMessage(`${payload.name} added to the local team catalog.`);
    router.refresh();
  }

  async function addPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading("player");
    setMessage("");

    const response = await fetch("/api/admin/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, name: playerName, jerseyNumber, position }),
    });
    const payload = await response.json();
    setLoading(null);

    if (!response.ok) {
      setMessage(payload.error || "Could not add player.");
      return;
    }

    setPlayerName("");
    setJerseyNumber("");
    setPosition("");
    setMessage(`${payload.name} added to ${payload.teamName}.`);
    router.refresh();
  }

  return (
    <section className="mt-6 rounded border border-white/10 bg-court-ink/90 p-5">
      <div className="flex items-start gap-3">
        <UsersRound className="mt-1 text-court-electric" />
        <div>
          <h2 className="text-2xl font-black">Teams & Players</h2>
          <p className="mt-1 text-sm text-white/60">
            Stored locally in JSON for now. Players appear in this event when their team matches {event.homeTeam} or {event.awayTeam}.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <form onSubmit={addTeam} className="rounded border border-white/10 bg-court-night/70 p-4">
          <h3 className="font-black">Add Team</h3>
          <div className="mt-4 grid gap-3">
            <input value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Team name" required className="input" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={shortCode} onChange={(event) => setShortCode(event.target.value.toUpperCase())} placeholder="Short code" className="input" />
              <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="City" className="input" />
            </div>
          </div>
          <button disabled={loading === "team"} className="mt-4 flex w-full items-center justify-center gap-2 rounded bg-court-electric px-4 py-3 font-black text-court-night disabled:opacity-60">
            {loading === "team" ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
            Add Team
          </button>
        </form>

        <form onSubmit={addPlayer} className="rounded border border-white/10 bg-court-night/70 p-4">
          <h3 className="font-black">Add Player</h3>
          <div className="mt-4 grid gap-3">
            <select value={teamId} onChange={(event) => setTeamId(event.target.value)} required className="input">
              {teams.map((team) => (
                <option key={team.id} value={team.id}>{team.name}</option>
              ))}
            </select>
            <input value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="Player name" required className="input" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={jerseyNumber} onChange={(event) => setJerseyNumber(event.target.value)} placeholder="Jersey number" className="input" />
              <input value={position} onChange={(event) => setPosition(event.target.value)} placeholder="Position" className="input" />
            </div>
          </div>
          <button disabled={loading === "player"} className="mt-4 flex w-full items-center justify-center gap-2 rounded bg-court-electric px-4 py-3 font-black text-court-night disabled:opacity-60">
            {loading === "player" ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
            Add Player
          </button>
        </form>
      </div>

      {message ? <p className="mt-4 rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm">{message}</p> : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-[16rem_1fr]">
        <div className="rounded border border-white/10 bg-white/[0.04] p-4">
          <h3 className="font-black">Matchup Teams</h3>
          <div className="mt-3 space-y-2">
            {eventTeams.length ? eventTeams.map((team) => (
              <div key={team.id} className="rounded bg-court-night/80 px-3 py-2">
                <div className="font-bold">{team.name}</div>
                <div className="text-xs text-white/45">{team.shortCode}{team.city ? ` | ${team.city}` : ""}</div>
              </div>
            )) : (
              <p className="text-sm text-white/55">Add these teams to the catalog to build rosters.</p>
            )}
          </div>
        </div>

        <div className="rounded border border-white/10 bg-white/[0.04] p-4">
          <h3 className="font-black">Event Player Pool</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {players.map((player) => (
              <div key={player.id} className="rounded bg-court-night/80 px-3 py-2">
                <div className="font-bold">{player.name}</div>
                <div className="text-xs text-white/45">#{player.jerseyNumber || "-"} | {player.teamName} | {player.position || "Player"}</div>
              </div>
            ))}
            {!players.length ? <p className="text-sm text-white/55">No players for this event yet.</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
