"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Home, RotateCcw, Send, Target } from "lucide-react";
import { calculateShot, streakBonus } from "@/lib/scoring";

type Status = "idle" | "countdown" | "playing" | "finished";
type LastShot = {
  id: number;
  result: "perfect" | "made" | "miss";
  points: number;
  bonus: number;
};

export function BeatBuzzerGame({ eventId, eventCode }: { eventId: string; eventCode?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(30);
  const [meterPosition, setMeterPosition] = useState(50);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [score, setScore] = useState(0);
  const [shotsTaken, setShotsTaken] = useState(0);
  const [shotsMade, setShotsMade] = useState(0);
  const [perfectShots, setPerfectShots] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [feedback, setFeedback] = useState("Tap start when the arena is ready.");
  const [lastShot, setLastShot] = useState<LastShot | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const meterRef = useRef(meterPosition);
  const directionRef = useRef(direction);

  const fanId = useMemo(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(`gameday_fan_${eventId}`) || "";
  }, [eventId]);

  useEffect(() => {
    meterRef.current = meterPosition;
    directionRef.current = direction;
  }, [meterPosition, direction]);

  useEffect(() => {
    if (status !== "countdown") return;
    if (countdown === 0) {
      setStatus("playing");
      setFeedback("Shoot on green for perfect points.");
      return;
    }
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 800);
    return () => window.clearTimeout(timer);
  }, [countdown, status]);

  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          setStatus("finished");
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      setMeterPosition((position) => {
        const next = directionRef.current === "right" ? position + 4 : position - 4;
        if (next >= 100) {
          setDirection("left");
          directionRef.current = "left";
          return 100;
        }
        if (next <= 0) {
          setDirection("right");
          directionRef.current = "right";
          return 0;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(timer);
  }, [status]);

  async function submit(finalScore = score) {
    if (!fanId || submitted) return;
    setSubmitted(true);
    await fetch("/api/beat-buzzer/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        fanId,
        score: finalScore,
        shotsTaken,
        shotsMade,
        perfectShots,
        maxStreak,
        metadata: { source: "web-mvp" },
      }),
    });
  }

  useEffect(() => {
    if (status === "finished") void submit();
  }, [status]);

  function start() {
    setStatus("countdown");
    setCountdown(3);
    setTimeLeft(30);
    setScore(0);
    setShotsTaken(0);
    setShotsMade(0);
    setPerfectShots(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setLastShot(null);
    setSubmitted(false);
    setFeedback("Get ready.");
  }

  function shoot() {
    if (status !== "playing") return;
    const shot = calculateShot(meterRef.current);
    const made = shot.result !== "miss";
    const nextStreak = made ? currentStreak + 1 : 0;
    const bonus = made ? streakBonus(nextStreak) : 0;

    setShotsTaken((value) => value + 1);
    if (made) setShotsMade((value) => value + 1);
    if (shot.result === "perfect") setPerfectShots((value) => value + 1);
    setCurrentStreak(nextStreak);
    setMaxStreak((value) => Math.max(value, nextStreak));
    setScore((value) => value + shot.points + bonus);
    setLastShot({ id: Date.now(), result: shot.result, points: shot.points, bonus });
    setFeedback(shot.result === "perfect" ? `Swish +${shot.points + bonus}` : shot.result === "made" ? `Made +${shot.points + bonus}` : "Miss");
  }

  return (
    <main className="safe-area court-lines flex min-h-screen items-center justify-center py-6">
      <section className="w-full max-w-xl rounded border border-white/10 bg-court-ink/90 p-5 shadow-glow">
        <div className="flex items-center justify-between">
          <Link href={`/event/${eventId}`} className="rounded border border-white/10 p-3 text-white/70 hover:text-white" aria-label="Back to lobby">
            <Home size={20} />
          </Link>
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-court-electric">Beat the Buzzer</p>
            <h1 className="text-4xl font-black">{score}</h1>
          </div>
          <button onClick={start} className="rounded border border-white/10 p-3 text-white/70 hover:text-white" aria-label="Restart game">
            <RotateCcw size={20} />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Stat label="Time" value={timeLeft} hot={timeLeft <= 5} />
          <Stat label="Made" value={`${shotsMade}/${shotsTaken}`} />
          <Stat label="Streak" value={currentStreak} />
        </div>

        {!fanId ? (
          <div className="mt-5 rounded border border-court-gold/30 bg-court-gold/10 p-4 text-center">
            <p className="font-black text-court-gold">Join this event first</p>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Scores only count after a fan joins through the event code, so the leaderboard knows which fan and match to update.
            </p>
            {eventCode ? (
              <Link href={`/join/${eventCode}`} className="mt-4 inline-flex w-full items-center justify-center rounded bg-court-electric px-5 py-3 font-black text-court-night">
                Join Event
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="relative mt-6 h-60 overflow-hidden rounded border border-white/10 bg-court-night">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent_45%),radial-gradient(circle_at_50%_0%,rgba(255,103,77,0.16),transparent_18rem)]" />
          <div className="absolute left-1/2 top-5 h-20 w-28 -translate-x-1/2 rounded border-4 border-white/75 bg-white/10 shadow-glow" />
          <div className="absolute left-1/2 top-[5.7rem] h-5 w-28 -translate-x-1/2 rounded-full border-4 border-court-fire bg-court-fire/20" />
          <div className="absolute left-1/2 top-[6.85rem] h-12 w-20 -translate-x-1/2 rounded-b-full border-x-2 border-b-2 border-white/25" />
          <div className="absolute bottom-5 left-1/2 h-20 w-40 -translate-x-1/2 rounded-t-full border-t-2 border-white/10" />

          {lastShot ? (
            <div
              key={lastShot.id}
              className={`shot-ball ${
                lastShot.result === "miss"
                  ? "shot-ball-miss"
                  : lastShot.result === "perfect"
                    ? "shot-ball-perfect"
                    : "shot-ball-made"
              }`}
            />
          ) : (
            <div className="absolute bottom-8 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full border-2 border-orange-200 bg-court-fire shadow-glow" />
          )}

          <div className="pointer-events-none absolute inset-x-4 top-32 text-center">
            {status === "countdown" ? (
              <p className="text-7xl font-black text-court-electric">{countdown}</p>
            ) : lastShot ? (
              <ShotFeedback shot={lastShot} />
            ) : (
              <p className="text-sm font-bold uppercase tracking-wide text-white/45">Watch the meter, then shoot</p>
            )}
          </div>
        </div>

        <div className="mt-5 text-center">
          <p className="text-sm font-bold text-white/70">Tap shoot when the marker is in the green center.</p>
          <p className="mt-1 text-xs uppercase tracking-wide text-white/45">Red misses | Yellow makes | Green is perfect</p>
        </div>

        <div className="relative mt-3 h-20 overflow-hidden rounded border border-white/10 bg-court-night">
          <div className="absolute inset-y-0 left-0 w-[35%] bg-court-fire/45" />
          <div className="absolute inset-y-0 left-[35%] w-[10%] bg-court-gold/70" />
          <div className="absolute inset-y-0 left-[45%] w-[10%] bg-court-electric/80" />
          <div className="absolute inset-y-0 left-[55%] w-[10%] bg-court-gold/70" />
          <div className="absolute inset-y-0 left-[65%] right-0 bg-court-fire/45" />
          <div className="absolute inset-x-0 top-2 grid grid-cols-[35fr_10fr_10fr_10fr_35fr] text-center text-[0.65rem] font-black uppercase tracking-wide text-court-night/80">
            <span>Miss</span>
            <span>Make</span>
            <span>Perfect</span>
            <span>Make</span>
            <span>Miss</span>
          </div>
          <div
            className="absolute top-2 h-16 w-10 -translate-x-1/2 rounded-full border-2 border-white bg-court-fire shadow-glow transition-transform"
            style={{ left: `${meterPosition}%` }}
          />
          <div
            className="absolute top-0 h-full w-1 -translate-x-1/2 rounded bg-white shadow-glow transition-transform"
            style={{ left: `${meterPosition}%` }}
          />
        </div>

        <div className={`mt-5 rounded border p-4 text-center text-xl font-black ${lastShot?.result === "miss" ? "border-court-fire/40 bg-court-fire/10" : "border-court-electric/30 bg-court-electric/10"}`}>
          {status === "countdown" ? countdown : feedback}
        </div>

        {status === "finished" ? (
          <div className="mt-5 grid gap-3">
            <div className="rounded border border-court-electric/30 bg-court-electric/10 p-4 text-center">
              <p className="text-sm text-white/70">Final score</p>
              <p className="text-5xl font-black text-court-electric">{score}</p>
              <p className="mt-2 text-sm text-white/70">Perfect shots: {perfectShots} | Max streak: {maxStreak}</p>
            </div>
            <Link href={`/event/${eventId}/leaderboard`} className="flex items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night">
              <Send size={18} />
              View Leaderboard
            </Link>
          </div>
        ) : (
          <button
            onClick={status === "idle" ? start : shoot}
            disabled={status === "countdown" || !fanId}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded bg-court-fire px-5 py-5 text-xl font-black text-white transition hover:brightness-110 disabled:opacity-60"
          >
            <Target size={22} />
            {status === "idle" ? "Start Game" : "Shoot"}
          </button>
        )}
      </section>
    </main>
  );
}

function Stat({ label, value, hot = false }: { label: string; value: string | number; hot?: boolean }) {
  return (
    <div className="rounded border border-white/10 bg-white/[0.04] p-3">
      <p className="text-xs uppercase tracking-wide text-white/45">{label}</p>
      <p className={`mt-1 text-2xl font-black ${hot ? "text-court-fire" : "text-white"}`}>{value}</p>
    </div>
  );
}

function ShotFeedback({ shot }: { shot: LastShot }) {
  const label = shot.result === "perfect" ? "SWISH" : shot.result === "made" ? "MADE" : "MISS";
  const points = shot.points + shot.bonus;

  return (
    <div className="inline-flex min-w-44 flex-col items-center rounded border border-white/10 bg-court-night/90 px-5 py-3 shadow-glow">
      <span className={`text-4xl font-black ${shot.result === "miss" ? "text-court-fire" : "text-court-electric"}`}>{label}</span>
      <span className="mt-1 text-sm font-black uppercase tracking-wide text-white/65">
        {shot.result === "miss" ? "No points" : `+${points} points`}
      </span>
      {shot.bonus ? <span className="mt-1 text-xs font-black uppercase tracking-wide text-court-gold">Streak bonus +{shot.bonus}</span> : null}
    </div>
  );
}
