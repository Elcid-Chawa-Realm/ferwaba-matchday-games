import { BroadcastLeaderboard } from "@/components/display/BroadcastLeaderboard";
import { store } from "@/lib/store";

export default async function DisplayLeaderboardPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <BroadcastLeaderboard title="Beat the Buzzer Leaderboard" entries={store.getLeaderboard(eventId, "beat_buzzer")} />;
}
