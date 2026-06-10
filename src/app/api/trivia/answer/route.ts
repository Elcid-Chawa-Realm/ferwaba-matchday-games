import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";

const AnswerSchema = z.object({
  eventId: z.string().min(1),
  fanId: z.string().min(1),
  questionId: z.string().min(1),
  selectedAnswer: z.string().min(1),
  responseTimeMs: z.number().int().min(0),
});

export async function POST(request: Request) {
  const body = AnswerSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid trivia answer." }, { status: 400 });
  }

  const result = store.submitTrivia(
    body.data.eventId,
    body.data.fanId,
    body.data.questionId,
    body.data.selectedAnswer,
    body.data.responseTimeMs,
  );

  if (!result) return NextResponse.json({ error: "Question not found." }, { status: 404 });
  return NextResponse.json(result);
}
