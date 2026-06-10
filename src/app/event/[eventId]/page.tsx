import { notFound } from "next/navigation";
import { EventLobby } from "@/components/fan/EventLobby";
import { store } from "@/lib/store";

export default async function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = store.getEvent(eventId);
  if (!event) notFound();
  return <EventLobby event={event} leaders={store.getLeaderboard(eventId, "overall")} />;
}
