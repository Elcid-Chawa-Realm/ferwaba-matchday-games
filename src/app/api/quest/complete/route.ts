import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const CompleteSchema = z.object({
  eventId: z.string().min(1),
  fanId: z.string().min(1),
  qrCode: z.string().min(3),
});

export async function POST(request: Request) {
  const body = CompleteSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid quest completion." }, { status: 400 });
  }

  const result = store.completeQuest(body.data.eventId, body.data.fanId, body.data.qrCode);
  if (!result) return NextResponse.json({ error: "Mission not found." }, { status: 404 });
  return NextResponse.json(result);
}
