export type Role = "fan" | "admin" | "broadcast";

export type EventStatus = "draft" | "published" | "live" | "completed" | "archived";

export type ModuleKey = "beat_buzzer" | "predictions" | "trivia" | "voting" | "quest" | "overall";

export type Fan = {
  id: string;
  nickname: string;
  deviceId?: string;
  createdAt: string;
};

export type GameEvent = {
  id: string;
  code: string;
  title: string;
  venue: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  estimatedDurationMinutes: number;
  joinOpensAt?: string;
  joinClosesAt?: string;
  status: EventStatus;
  sponsorName: string;
  sponsorLogoUrl?: string;
  broadcastPartner?: string;
};

export type Team = {
  id: string;
  name: string;
  shortCode: string;
  city?: string;
  createdAt: string;
};

export type CatalogPlayer = {
  id: string;
  teamId: string;
  teamName: string;
  name: string;
  jerseyNumber: string;
  position: string;
  createdAt: string;
};

export type Player = {
  id: string;
  eventId: string;
  teamName: string;
  name: string;
  jerseyNumber: string;
  position: string;
};

export type PredictionQuestion = {
  id: string;
  eventId: string;
  question: string;
  options: string[];
  correctAnswer?: string;
  points: number;
  riskLevel: "low" | "medium" | "high";
  status: "draft" | "published" | "locked" | "scored";
};

export type PredictionAnswer = {
  questionId: string;
  eventId: string;
  fanId: string;
  selectedAnswer: string;
  isCorrect?: boolean;
  pointsAwarded: number;
};

export type VotingCategory = {
  id: string;
  eventId: string;
  title: string;
  description: string;
  status: "draft" | "open" | "closed";
};

export type Vote = {
  categoryId: string;
  eventId: string;
  fanId: string;
  playerId?: string;
  optionLabel?: string;
};

export type TriviaQuestion = {
  id: string;
  eventId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  timeLimitSeconds: number;
  sortOrder: number;
};

export type QuestMission = {
  id: string;
  eventId: string;
  title: string;
  description: string;
  missionType: "qr_scan" | "trivia" | "social" | "sponsor" | "game";
  qrCode: string;
  points: number;
  sponsorName?: string;
  status: "draft" | "published" | "closed";
};

export type LeaderboardEntry = {
  eventId: string;
  fanId: string;
  nickname: string;
  module: ModuleKey;
  score: number;
  updatedAt: string;
};

export type BeatBuzzerRun = {
  id: string;
  eventId: string;
  fanId: string;
  score: number;
  shotsTaken: number;
  shotsMade: number;
  perfectShots: number;
  maxStreak: number;
  durationSeconds: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
};
