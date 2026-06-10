"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { TriviaQuestion } from "@/types/gameday";

export function TriviaClient({ eventId, questions }: { eventId: string; questions: TriviaQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [message, setMessage] = useState("");
  const fanId = useMemo(() => (typeof window === "undefined" ? "" : localStorage.getItem(`gameday_fan_${eventId}`) || ""), [eventId]);
  const question = questions[index];

  async function answer(selectedAnswer: string) {
    const responseTimeMs = Date.now() - startedAt;
    const response = await fetch("/api/trivia/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, fanId, questionId: question.id, selectedAnswer, responseTimeMs }),
    });
    const payload = await response.json();
    setMessage(response.ok ? `${payload.isCorrect ? "Correct" : "Not quite"} | ${payload.pointsAwarded} pts` : payload.error);
    window.setTimeout(() => {
      setIndex((value) => Math.min(value + 1, questions.length - 1));
      setStartedAt(Date.now());
      setMessage("");
    }, 900);
  }

  if (!question) return null;

  return (
    <div className="space-y-4">
      <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70"><ArrowLeft size={16} /> Lobby</Link>
      <section className="rounded border border-white/10 bg-white/[0.04] p-5">
        <div className="flex items-center gap-2 text-court-fire">
          <HelpCircle size={20} />
          <span className="text-sm font-black uppercase tracking-wide">Question {index + 1}/{questions.length}</span>
        </div>
        <h1 className="mt-4 text-2xl font-black">{question.question}</h1>
        <div className="mt-5 grid gap-3">
          {question.options.map((option) => (
            <button
              key={option}
              onClick={() => answer(option)}
              disabled={Boolean(message)}
              className="rounded border border-white/10 bg-court-night/70 p-4 text-left font-bold transition hover:border-court-fire disabled:opacity-60"
            >
              {option}
            </button>
          ))}
        </div>
        {message ? <p className="mt-4 rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm">{message}</p> : null}
      </section>
    </div>
  );
}
