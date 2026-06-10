import { NextResponse } from "next/server";
import { z } from "zod";
import { PredictionQuestionsSchema } from "@/lib/ai/schemas";

const RequestSchema = z.object({
  count: z.number().int().min(1).max(15).default(5),
  homeTeam: z.string().default("REG BBC"),
  awayTeam: z.string().default("Patriots BBC"),
  venue: z.string().default("BK Arena"),
});

export async function POST(request: Request) {
  const body = RequestSchema.parse(await request.json());
  const generated = Array.from({ length: body.count }, (_, index) => ({
    question: `What happens first at ${body.venue} in prediction ${index + 1}?`,
    options: [body.homeTeam, body.awayTeam, "Too close to call"].slice(0, index % 2 ? 3 : 2),
    points: Math.min(50, 10 + index * 5),
    riskLevel: index % 3 === 0 ? "low" : index % 3 === 1 ? "medium" : "high",
  }));

  return NextResponse.json({ status: "draft", items: PredictionQuestionsSchema.parse(generated) });
}
