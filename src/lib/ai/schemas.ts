import { z } from "zod";

export const TriviaQuestionSchema = z.object({
  question: z.string().min(5),
  options: z.array(z.string()).length(4),
  correctAnswer: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  category: z.string(),
});

export const TriviaQuestionsSchema = z.array(TriviaQuestionSchema).min(1).max(20);

export const PredictionQuestionSchema = z.object({
  question: z.string().min(5),
  options: z.array(z.string()).min(2).max(5),
  points: z.number().int().min(5).max(50),
  riskLevel: z.enum(["low", "medium", "high"]),
});

export const PredictionQuestionsSchema = z.array(PredictionQuestionSchema).min(1).max(15);

export const QuestMissionSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
  points: z.number().int().min(5).max(100),
  missionType: z.enum(["qr_scan", "trivia", "social", "sponsor", "game"]),
});

export const QuestMissionsSchema = z.array(QuestMissionSchema).min(1).max(10);
