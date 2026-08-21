import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";

const TeamSchema = z.object({
  name: z.string().min(2).max(80),
  shortCode: z.string().max(12).optional(),
  city: z.string().max(60).optional(),
});

export async function GET() {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(store.getTeams());
}

export async function POST(request: Request) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = TeamSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json(
      { error: "Invalid team details." },
      { status: 400 },
    );
  }

  const result = store.addTeam(body.data);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  return NextResponse.json(result.team, { status: 201 });
}
