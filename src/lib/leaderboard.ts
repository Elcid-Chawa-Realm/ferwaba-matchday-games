import { ModuleKey } from "@/types/gameday";
import { store } from "./store";

export async function upsertLeaderboardEntry(input: {
  eventId: string;
  fanId: string;
  module: ModuleKey;
  score: number;
}) {
  store.upsertLeaderboardEntry(input);
}
