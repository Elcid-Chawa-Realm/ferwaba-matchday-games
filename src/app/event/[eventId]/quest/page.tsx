import { QuestClient } from "@/components/fan/QuestClient";
import { store } from "@/lib/store";

export default async function QuestPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-2xl">
        <h1 className="mb-5 text-4xl font-black">Arena Quest</h1>
        <QuestClient eventId={eventId} missions={store.getQuestMissions(eventId)} />
      </section>
    </main>
  );
}
