import { TriviaClient } from "@/components/fan/TriviaClient";
import { store } from "@/lib/store";

export default async function TriviaPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-2xl">
        <h1 className="mb-5 text-4xl font-black">Halftime Trivia Battle</h1>
        <TriviaClient eventId={eventId} questions={store.getTrivia(eventId)} />
      </section>
    </main>
  );
}
