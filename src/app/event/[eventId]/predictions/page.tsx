import { PredictionsClient } from "@/components/fan/PredictionsClient";
import { store } from "@/lib/store";

export default async function PredictionsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-2xl">
        <h1 className="mb-5 text-4xl font-black">Fan Prediction Arena</h1>
        <PredictionsClient eventId={eventId} questions={store.getPredictions(eventId)} />
      </section>
    </main>
  );
}
