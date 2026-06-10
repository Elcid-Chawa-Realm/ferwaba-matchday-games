import { BeatBuzzerGame } from "@/components/games/BeatBuzzerGame";

export default async function BeatBuzzerPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <BeatBuzzerGame eventId={eventId} />;
}
