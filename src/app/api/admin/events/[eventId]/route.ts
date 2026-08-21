import { NextResponse } from "next/server";
import { z } from "zod";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";
import { data } from "@/lib/data";

const UpdateSchema = z.object({
  title: z.string().max(80).optional(),
  code: z.string().max(32).optional(),
  venue: z.string().min(2).max(80).optional(),
  homeTeam: z.string().min(2).max(60).optional(),
  awayTeam: z.string().min(2).max(60).optional(),
  startTime: z.string().datetime().optional(),
  estimatedDurationMinutes: z.number().int().min(30).max(360).optional(),
  status: z
    .enum(["draft", "published", "live", "completed", "archived"])
    .optional(),
  sponsorName: z.string().max(80).optional(),
  broadcastPartner: z.string().max(80).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { eventId } = await params;
  const body = UpdateSchema.safeParse(await request.json());
  if (!body.success)
    return NextResponse.json(
      { error: "Invalid event details." },
      { status: 400 },
    );
  const result = await data.updateEvent(eventId, body.data);
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result.event);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await data.deleteEvent((await params).eventId);
  if ("error" in result)
    return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json(result);
}
