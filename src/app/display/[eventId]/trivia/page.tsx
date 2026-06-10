import { store } from "@/lib/store";

export default async function DisplayTriviaPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const [question] = store.getTrivia(eventId);

  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-12">
      <section className="w-full max-w-6xl">
        <p className="text-2xl font-black uppercase tracking-wide text-court-fire">Halftime Trivia Battle</p>
        <h1 className="mt-5 text-7xl font-black leading-tight">{question?.question}</h1>
        <div className="mt-10 grid grid-cols-2 gap-5">
          {question?.options.map((option) => (
            <div key={option} className="rounded border border-white/10 bg-white/[0.06] p-8 text-4xl font-black">{option}</div>
          ))}
        </div>
      </section>
    </main>
  );
}
