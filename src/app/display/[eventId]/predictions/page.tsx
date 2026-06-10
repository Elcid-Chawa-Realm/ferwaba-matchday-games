import { store } from "@/lib/store";

export default async function DisplayPredictionsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const [poll] = store.getPredictionResults(eventId);

  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-12">
      <section className="w-full max-w-6xl">
        <p className="text-2xl font-black uppercase tracking-wide text-court-electric">Live Prediction Results</p>
        <h1 className="mt-4 text-6xl font-black">{poll?.question.question || "Who will win tonight?"}</h1>
        <div className="mt-10 space-y-5">
          {poll?.results.map((result) => (
            <div key={result.option}>
              <div className="mb-2 flex justify-between text-3xl font-black">
                <span>{result.option}</span>
                <span className="text-court-electric">{result.percent}%</span>
              </div>
              <div className="h-8 overflow-hidden rounded bg-white/10">
                <div className="h-full bg-court-electric" style={{ width: `${result.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
