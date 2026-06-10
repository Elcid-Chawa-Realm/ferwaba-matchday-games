"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Vote } from "lucide-react";
import { Player, VotingCategory } from "@/types/gameday";

export function VotingClient({ eventId, categories, players }: { eventId: string; categories: VotingCategory[]; players: Player[] }) {
  const [message, setMessage] = useState("");
  const fanId = useMemo(() => (typeof window === "undefined" ? "" : localStorage.getItem(`gameday_fan_${eventId}`) || ""), [eventId]);

  async function vote(categoryId: string, playerId: string) {
    const response = await fetch("/api/votes/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, fanId, categoryId, playerId }),
    });
    setMessage(response.ok ? "Vote saved. You can change it until voting closes." : "Vote failed.");
  }

  return (
    <div className="space-y-4">
      <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70"><ArrowLeft size={16} /> Lobby</Link>
      {categories.map((category) => (
        <section key={category.id} className="rounded border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-start gap-3">
            <Vote className="mt-1 text-court-gold" />
            <div>
              <h2 className="text-xl font-black">{category.title}</h2>
              <p className="mt-1 text-sm text-white/70">{category.description}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3">
            {players.map((player) => (
              <button
                key={player.id}
                onClick={() => vote(category.id, player.id)}
                className="flex items-center justify-between rounded border border-white/10 bg-court-night/70 p-4 text-left transition hover:border-court-gold/60"
              >
                <span>
                  <span className="block font-black">{player.name}</span>
                  <span className="text-sm text-white/55">#{player.jerseyNumber} | {player.teamName} | {player.position}</span>
                </span>
                <Check className="text-court-electric" size={18} />
              </button>
            ))}
          </div>
        </section>
      ))}
      {message ? <p className="rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm">{message}</p> : null}
    </div>
  );
}
