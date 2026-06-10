"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Home, RotateCcw, Send, Target } from "lucide-react";
import { calculateShot, streakBonus } from "@/lib/scoring";

type Status = "idle" | "countdown" | "playing" | "finished";

export function BeatBuzzerGame({ eventId }: { eventId: string }) {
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
    setFeedback(shot.result === "perfect" ? `Perfect +${shot.points + bonus}` : shot.result === "made" ? `Bucket +${shot.points + bonus}` : "Miss");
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

        <div className="relative mt-7 h-16 overflow-hidden rounded border border-white/10 bg-court-night">
          <div className="absolute inset-y-0 left-0 w-[35%] bg-court-fire/45" />
          <div className="absolute inset-y-0 left-[35%] w-[10%] bg-court-gold/70" />
          <div className="absolute inset-y-0 left-[45%] w-[10%] bg-court-electric/80" />
          <div className="absolute inset-y-0 left-[55%] w-[10%] bg-court-gold/70" />
          <div className="absolute inset-y-0 left-[65%] right-0 bg-court-fire/45" />
          <div
            className="absolute top-0 h-full w-1.5 rounded bg-white shadow-glow transition-transform"
            style={{ transform: `translateX(calc(${meterPosition}% * 1 - 3px))` }}
          />
        </div>

        <div className="mt-5 rounded border border-white/10 bg-white/[0.04] p-4 text-center text-lg font-black">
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
            disabled={status === "countdown"}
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
