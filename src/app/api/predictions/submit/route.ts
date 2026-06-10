import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const SubmitSchema = z.object({
  eventId: z.string().min(1),
  fanId: z.string().min(1),
  answers: z.array(z.object({
    questionId: z.string().min(1),
    selectedAnswer: z.string().min(1),
  })).min(1),
});

export async function POST(request: Request) {
  const body = SubmitSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid prediction answers." }, { status: 400 });
  }

  const result = store.submitPredictions(body.data.eventId, body.data.fanId, body.data.answers);
  return NextResponse.json(result);
}
