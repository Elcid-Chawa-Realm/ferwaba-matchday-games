import { NextResponse } from "next/server";
import { z } from "zod";
import { data } from "@/lib/data";

const SubmitSchema = z.object({
  eventId: z.string().min(1),
  fanId: z.string().min(1),
  score: z.number().int().min(0).max(999),
  shotsTaken: z.number().int().min(0),
  shotsMade: z.number().int().min(0),
  perfectShots: z.number().int().min(0),
  maxStreak: z.number().int().min(0),
  metadata: z.record(z.unknown()).optional(),
});

export async function POST(request: Request) {
  const body = SubmitSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid game submission." }, { status: 400 });
  }

  const run = await data.submitBeatBuzzer({ ...body.data, durationSeconds: 30 });
  return NextResponse.json({ run, leaderboard: await data.getLeaderboard(body.data.eventId, "beat_buzzer") });
}
