import { NextResponse } from "next/server";
import { z } from "zod";
import { data } from "@/lib/data";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";

const EventSchema = z.object({
  title: z.string().max(80).optional(),
  code: z.string().max(32).optional(),
  venue: z.string().min(2).max(80),
  homeTeam: z.string().min(2).max(60),
  awayTeam: z.string().min(2).max(60),
  startTime: z.string().datetime(),
  estimatedDurationMinutes: z.number().int().min(30).max(360),
  status: z
    .enum(["draft", "published", "live", "completed", "archived"])
    .default("draft"),
  sponsorName: z.string().max(80).optional(),
  broadcastPartner: z.string().max(80).optional(),
});

export async function GET() {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await data.getEvents());
}

const EventUpdateSchema = EventSchema.partial();

export async function POST(request: Request) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = EventSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json(
      { error: "Invalid event details." },
      { status: 400 },
    );
  }

  const result = await data.createEvent(body.data);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  return NextResponse.json(result.event, { status: 201 });
}
