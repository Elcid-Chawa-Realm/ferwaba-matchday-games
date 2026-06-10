import { VotingClient } from "@/components/fan/VotingClient";
import { store } from "@/lib/store";

export default async function VotePage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-2xl">
        <h1 className="mb-5 text-4xl font-black">Fan MVP Voting</h1>
        <VotingClient eventId={eventId} categories={store.getVotingCategories(eventId)} players={store.getPlayers(eventId)} />
      </section>
    </main>
  );
}
