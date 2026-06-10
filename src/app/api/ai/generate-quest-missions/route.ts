import { NextResponse } from "next/server";
import { z } from "zod";
import { QuestMissionsSchema } from "@/lib/ai/schemas";

const RequestSchema = z.object({
  count: z.number().int().min(1).max(10).default(5),
  eventTitle: z.string().default("FERWABA GameDay Demo"),
  venue: z.string().default("BK Arena"),
  sponsorName: z.string().default("Digital Realm Entertainment"),
});

export async function POST(request: Request) {
  const body = RequestSchema.parse(await request.json());
  const missionTypes = ["sponsor", "social", "trivia", "game", "qr_scan"] as const;
  const generated = Array.from({ length: body.count }, (_, index) => ({
    title: `${body.sponsorName} Quest ${index + 1}`,
    description: `Complete a fast fan-zone action at ${body.venue} for ${body.eventTitle}.`,
    points: 10 + index * 5,
    missionType: missionTypes[index % missionTypes.length],
  }));

  return NextResponse.json({ status: "draft", items: QuestMissionsSchema.parse(generated) });
}
