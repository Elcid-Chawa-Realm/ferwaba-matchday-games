"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export function EventCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    if (normalizedCode)
      router.push(`/join/${encodeURIComponent(normalizedCode)}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="event-code" className="sr-only">
        Event code
      </label>
      <input
        id="event-code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        placeholder="Enter event code"
        autoCapitalize="characters"
        maxLength={32}
        className="min-w-0 flex-1 rounded border border-white/10 bg-court-night px-4 py-3 font-bold uppercase outline-none ring-court-electric/40 focus:ring-4"
        required
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded bg-court-electric px-5 py-3 font-black text-court-night"
      >
        Play Event Games <ArrowRight size={18} />
      </button>
    </form>
  );
}
