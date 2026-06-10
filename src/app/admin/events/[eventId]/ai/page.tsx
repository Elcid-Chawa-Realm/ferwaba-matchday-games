import { Sparkles } from "lucide-react";

export default function AIGeneratorPage() {
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-4xl rounded border border-white/10 bg-white/[0.04] p-5">
        <div className="flex items-center gap-3 text-court-electric">
          <Sparkles />
          <h1 className="text-4xl font-black text-white">AI Content Generator</h1>
        </div>
        <p className="mt-4 text-white/65">Server endpoints validate generated trivia, predictions, and quest missions with Zod and return draft content for admin review.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ["/api/ai/generate-trivia", "Generate Trivia"],
            ["/api/ai/generate-predictions", "Generate Predictions"],
            ["/api/ai/generate-quest-missions", "Generate Missions"],
          ].map(([href, label]) => (
            <form key={href} action={href} method="post" className="rounded border border-white/10 bg-court-night/70 p-4">
              <h2 className="font-black">{label}</h2>
              <p className="mt-2 text-sm text-white/55">Use this route from the admin UI or API client.</p>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
