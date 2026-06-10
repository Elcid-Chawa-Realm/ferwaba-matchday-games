import { store } from "@/lib/store";

export default async function DisplayMvpPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const [category] = store.getVoteResults(eventId);
  const [leader] = category?.results || [];

  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-12">
      <section className="w-full max-w-6xl text-center">
        <p className="text-2xl font-black uppercase tracking-wide text-court-gold">Fan MVP Voting</p>
        <h1 className="mt-5 text-8xl font-black">{leader?.player.name || "Voting Open"}</h1>
        <p className="mt-6 text-5xl font-black text-court-electric">{leader?.count || 0} votes</p>
        <p className="mt-8 text-2xl text-white/60">Scan the GameDay QR to vote live</p>
      </section>
    </main>
  );
}
