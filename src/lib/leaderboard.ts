import { ModuleKey } from "@/types/gameday";
import { data } from "./data";

export async function upsertLeaderboardEntry(input: {
  eventId: string;
  fanId: string;
  module: ModuleKey;
  score: number;
}) {
  await data.upsertLeaderboardEntry(input);
}
