"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { PredictionQuestion } from "@/types/gameday";

export function PredictionsClient({ eventId, questions }: { eventId: string; questions: PredictionQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const fanId = useMemo(() => (typeof window === "undefined" ? "" : localStorage.getItem(`gameday_fan_${eventId}`) || ""), [eventId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/predictions/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        fanId,
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer })),
      }),
    });
    const payload = await response.json();
    setMessage(response.ok ? `Locked in. You earned ${payload.pointsAwarded} early points.` : payload.error);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70"><ArrowLeft size={16} /> Lobby</Link>
      {questions.map((question) => (
        <fieldset key={question.id} className="rounded border border-white/10 bg-white/[0.04] p-4">
          <legend className="mb-3 font-black">{question.question}</legend>
          <div className="grid gap-2">
            {question.options.map((option) => (
              <label key={option} className="flex items-center gap-3 rounded border border-white/10 bg-court-night/70 p-3">
                <input
                  type="radio"
                  name={question.id}
                  value={option}
                  onChange={() => setAnswers((value) => ({ ...value, [question.id]: option }))}
                  required
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs uppercase tracking-wide text-court-gold">{question.riskLevel} risk | {question.points} pts</p>
        </fieldset>
      ))}
      {message ? <p className="rounded border border-court-electric/30 bg-court-electric/10 p-3 text-sm">{message}</p> : null}
      <button className="flex w-full items-center justify-center gap-2 rounded bg-court-electric px-5 py-4 font-black text-court-night">
        <Send size={18} />
        Submit Predictions
      </button>
    </form>
  );
}
