import { NextRequest, NextResponse } from "next/server";
import { assertFantasyAdmin } from "@/lib/fantasy/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    await assertFantasyAdmin(req);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  const { roundId } = await req.json();
  const { error } = await admin
    .from("fantasy_rounds")
    .update({ published: true, status: "final" })
    .eq("id", roundId);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
