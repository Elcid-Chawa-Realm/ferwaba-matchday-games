import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";

const PlayerSchema = z.object({
  teamId: z.string().min(1),
  name: z.string().min(2).max(80),
  jerseyNumber: z.string().max(8).optional(),
  position: z.string().max(40).optional(),
});

export async function GET() {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(store.getCatalogPlayers());
}

export async function POST(request: Request) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = PlayerSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json(
      { error: "Invalid player details." },
      { status: 400 },
    );
  }

  const result = store.addCatalogPlayer(body.data);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json(result.player, { status: 201 });
}
