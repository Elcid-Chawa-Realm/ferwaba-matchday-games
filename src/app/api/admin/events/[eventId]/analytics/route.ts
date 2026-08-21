import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  try {
    await assertFantasyAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { eventId } = await params;
  return NextResponse.json(store.getAnalytics(eventId));
}
