import { BeatBuzzerGame } from "@/components/games/BeatBuzzerGame";
import { data } from "@/lib/data";

export default async function BeatBuzzerPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await data.getEvent(eventId);
  return <BeatBuzzerGame eventId={eventId} eventCode={event?.code} />;
}
