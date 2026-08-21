"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const result =
      mode === "sign-in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    if (mode === "sign-up" && !result.data.session) {
      setMessage(
        "Account created. Check your email to confirm your account, then sign in.",
      );
      setMode("sign-in");
      setLoading(false);
      return;
    }

    router.replace("/fantasy/play");
    router.refresh();
  }

  return (
    <main className="safe-area court-lines flex min-h-screen items-center justify-center px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded border border-white/10 bg-court-ink/90 p-8"
      >
        <Link href="/" className="text-sm text-white/60">
          ← GameDay Arena
        </Link>
        <h1 className="mt-5 text-3xl font-black">
          {mode === "sign-in" ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-2 text-white/60">Sign in to play the fantasy game.</p>
        <label className="mt-6 block text-sm font-bold" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded bg-white/10 px-4 py-3 outline-none"
        />
        <label className="mt-4 block text-sm font-bold" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={6}
          autoComplete={
            mode === "sign-in" ? "current-password" : "new-password"
          }
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded bg-white/10 px-4 py-3 outline-none"
        />
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        {message && (
          <p className="mt-4 text-sm text-court-electric">{message}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded bg-court-electric px-5 py-4 font-black text-court-night disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : mode === "sign-in"
              ? "Sign in"
              : "Create account"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "sign-in" ? "sign-up" : "sign-in");
            setError("");
            setMessage("");
          }}
          className="mt-5 w-full text-sm text-white/60 underline"
        >
          {mode === "sign-in"
            ? "Need an account? Create one"
            : "Already have an account? Sign in"}
        </button>
      </form>
    </main>
  );
}
