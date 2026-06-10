import { notFound } from "next/navigation";
import { EventLobby } from "@/components/fan/EventLobby";
import { data } from "@/lib/data";

export default async function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await data.getEvent(eventId);
  if (!event) notFound();
  return <EventLobby event={event} leaders={await data.getLeaderboard(eventId, "overall")} />;
}
