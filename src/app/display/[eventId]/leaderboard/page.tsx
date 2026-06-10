import { BroadcastLeaderboard } from "@/components/display/BroadcastLeaderboard";
import { data } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DisplayLeaderboardPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <BroadcastLeaderboard title="Beat the Buzzer Leaderboard" entries={await data.getLeaderboard(eventId, "beat_buzzer")} />;
}
