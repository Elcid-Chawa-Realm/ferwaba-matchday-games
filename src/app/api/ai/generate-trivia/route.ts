import { NextResponse } from "next/server";
import { z } from "zod";
import { TriviaQuestionsSchema } from "@/lib/ai/schemas";

const RequestSchema = z.object({
  count: z.number().int().min(1).max(20).default(5),
  eventTitle: z.string().default("FERWABA GameDay Demo"),
  homeTeam: z.string().default("REG BBC"),
  awayTeam: z.string().default("Patriots BBC"),
  venue: z.string().default("BK Arena"),
});

export async function POST(request: Request) {
  const body = RequestSchema.parse(await request.json());
  const generated = Array.from({ length: body.count }, (_, index) => ({
    question: `${body.homeTeam} vs ${body.awayTeam}: sample FERWABA trivia question ${index + 1}?`,
    options: ["Fast break", "Shot clock", "Three-pointer", "Free throw"],
    correctAnswer: "Three-pointer",
    difficulty: index % 3 === 0 ? "easy" : index % 3 === 1 ? "medium" : "hard",
    category: "Basketball Culture",
  }));

  return NextResponse.json({ status: "draft", items: TriviaQuestionsSchema.parse(generated) });
}
