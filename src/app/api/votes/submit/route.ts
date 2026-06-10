import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const SubmitSchema = z.object({
  eventId: z.string().min(1),
  fanId: z.string().min(1),
  categoryId: z.string().min(1),
  playerId: z.string().optional(),
  optionLabel: z.string().optional(),
});

export async function POST(request: Request) {
  const body = SubmitSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid vote." }, { status: 400 });
  }

  return NextResponse.json(store.submitVote(
    body.data.eventId,
    body.data.fanId,
    body.data.categoryId,
    body.data.playerId,
    body.data.optionLabel,
  ));
}
