import {
  BeatBuzzerRun,
  Fan,
  GameEvent,
  LeaderboardEntry,
  ModuleKey,
  Player,
  PredictionAnswer,
  PredictionQuestion,
  QuestMission,
  TriviaQuestion,
  Vote,
  VotingCategory,
} from "@/types/gameday";
import { makeId } from "./utils";

const demoEvent: GameEvent = {
  id: "event_demo2026",
  code: "DEMO2026",
  title: "FERWABA GameDay Demo",
  venue: "BK Arena",
  homeTeam: "REG BBC",
  awayTeam: "Patriots BBC",
  startTime: new Date("2026-08-15T18:00:00+02:00").toISOString(),
  status: "live",
  sponsorName: "Digital Realm Entertainment",
};

const players: Player[] = [
  { id: "p_1", eventId: demoEvent.id, teamName: "REG BBC", name: "Kenny Gasana", jerseyNumber: "10", position: "Guard" },
  { id: "p_2", eventId: demoEvent.id, teamName: "REG BBC", name: "Aime Ndizeye", jerseyNumber: "21", position: "Forward" },
  { id: "p_3", eventId: demoEvent.id, teamName: "Patriots BBC", name: "Aristide Mugabe", jerseyNumber: "8", position: "Guard" },
  { id: "p_4", eventId: demoEvent.id, teamName: "Patriots BBC", name: "Prince Ibeh", jerseyNumber: "34", position: "Center" },
];

const predictionQuestions: PredictionQuestion[] = [
  {
    id: "pred_1",
    eventId: demoEvent.id,
    question: "Who wins tonight's GameDay matchup?",
    options: ["REG BBC", "Patriots BBC"],
    points: 10,
    riskLevel: "low",
    status: "published",
  },
  {
    id: "pred_2",
    eventId: demoEvent.id,
    question: "Which team reaches 20 points first?",
    options: ["REG BBC", "Patriots BBC", "Both stay under 20 early"],
    points: 20,
    riskLevel: "medium",
    status: "published",
  },
  {
    id: "pred_3",
    eventId: demoEvent.id,
    question: "How many made threes will fans see in the fourth quarter?",
    options: ["0-2", "3-5", "6+"],
    points: 35,
    riskLevel: "high",
    status: "published",
  },
];

const votingCategories: VotingCategory[] = [
  {
    id: "vote_mvp",
    eventId: demoEvent.id,
    title: "Fan MVP",
    description: "Pick the player who owned the moment.",
    status: "open",
  },
];

const triviaQuestions: TriviaQuestion[] = [
  {
    id: "trivia_1",
    eventId: demoEvent.id,
    question: "How many points is a shot worth from behind the arc?",
    options: ["1", "2", "3", "4"],
    correctAnswer: "3",
    category: "Rules",
    difficulty: "easy",
    timeLimitSeconds: 15,
    sortOrder: 1,
  },
  {
    id: "trivia_2",
    eventId: demoEvent.id,
    question: "What does FERWABA organize nationally?",
    options: ["Basketball", "Cycling", "Volleyball", "Tennis"],
    correctAnswer: "Basketball",
    category: "Rwanda Basketball",
    difficulty: "easy",
    timeLimitSeconds: 15,
    sortOrder: 2,
  },
];

const questMissions: QuestMission[] = [
  {
    id: "quest_1",
    eventId: demoEvent.id,
    title: "Scan the Fan Zone",
    description: "Find the Digital Realm booth and scan the GameDay QR.",
    missionType: "sponsor",
    qrCode: "MISSION-FAN-ZONE",
    points: 20,
    sponsorName: "Digital Realm Entertainment",
    status: "published",
  },
  {
    id: "quest_2",
    eventId: demoEvent.id,
    title: "Halftime Hype Check",
    description: "Scan the halftime screen QR after the buzzer.",
    missionType: "qr_scan",
    qrCode: "MISSION-HALFTIME",
    points: 15,
    status: "published",
  },
];

const fans = new Map<string, Fan>([
  ["fan_seed_1", { id: "fan_seed_1", nickname: "Elcid", createdAt: new Date().toISOString() }],
  ["fan_seed_2", { id: "fan_seed_2", nickname: "KigaliHooper", createdAt: new Date().toISOString() }],
  ["fan_seed_3", { id: "fan_seed_3", nickname: "FanMVP", createdAt: new Date().toISOString() }],
]);

const participants = new Set<string>([
  `${demoEvent.id}:fan_seed_1`,
  `${demoEvent.id}:fan_seed_2`,
  `${demoEvent.id}:fan_seed_3`,
]);

const leaderboard = new Map<string, LeaderboardEntry>([
  [`${demoEvent.id}:fan_seed_1:beat_buzzer`, { eventId: demoEvent.id, fanId: "fan_seed_1", nickname: "Elcid", module: "beat_buzzer", score: 52, updatedAt: new Date().toISOString() }],
  [`${demoEvent.id}:fan_seed_2:beat_buzzer`, { eventId: demoEvent.id, fanId: "fan_seed_2", nickname: "KigaliHooper", module: "beat_buzzer", score: 47, updatedAt: new Date().toISOString() }],
  [`${demoEvent.id}:fan_seed_3:beat_buzzer`, { eventId: demoEvent.id, fanId: "fan_seed_3", nickname: "FanMVP", module: "beat_buzzer", score: 41, updatedAt: new Date().toISOString() }],
]);

const beatBuzzerRuns: BeatBuzzerRun[] = [];
const predictionAnswers: PredictionAnswer[] = [];
const votes: Vote[] = [
  { eventId: demoEvent.id, categoryId: "vote_mvp", fanId: "fan_seed_1", playerId: "p_1" },
  { eventId: demoEvent.id, categoryId: "vote_mvp", fanId: "fan_seed_2", playerId: "p_3" },
  { eventId: demoEvent.id, categoryId: "vote_mvp", fanId: "fan_seed_3", playerId: "p_1" },
];
const questCompletions = new Set<string>();

function leaderboardKey(eventId: string, fanId: string, module: ModuleKey) {
  return `${eventId}:${fanId}:${module}`;
}

function fanNickname(fanId: string) {
  return fans.get(fanId)?.nickname || "Fan";
}

export const store = {
  events: [demoEvent],
  getEventByCode(code: string) {
    return this.events.find((event) => event.code.toLowerCase() === code.toLowerCase());
  },
  getEvent(eventId: string) {
    return this.events.find((event) => event.id === eventId);
  },
  getPlayers(eventId: string) {
    return players.filter((player) => player.eventId === eventId);
  },
  getPredictions(eventId: string) {
    return predictionQuestions.filter((question) => question.eventId === eventId && question.status !== "draft");
  },
  getVotingCategories(eventId: string) {
    return votingCategories.filter((category) => category.eventId === eventId && category.status !== "draft");
  },
  getTrivia(eventId: string) {
    return triviaQuestions.filter((question) => question.eventId === eventId).sort((a, b) => a.sortOrder - b.sortOrder);
  },
  getQuestMissions(eventId: string) {
    return questMissions.filter((mission) => mission.eventId === eventId && mission.status !== "draft");
  },
  joinFan(eventCode: string, nickname: string, deviceId?: string) {
    const event = this.getEventByCode(eventCode);
    if (!event) return null;

    const existing = [...fans.values()].find((fan) => fan.deviceId === deviceId && deviceId);
    const fan = existing || {
      id: makeId("fan"),
      nickname,
      deviceId,
      createdAt: new Date().toISOString(),
    };

    if (!existing) fans.set(fan.id, fan);
    participants.add(`${event.id}:${fan.id}`);
    return { fan, event };
  },
  submitBeatBuzzer(input: Omit<BeatBuzzerRun, "id" | "createdAt" | "durationSeconds"> & { durationSeconds?: number }) {
    const run: BeatBuzzerRun = {
      ...input,
      id: makeId("run"),
      durationSeconds: input.durationSeconds || 30,
      createdAt: new Date().toISOString(),
    };
    beatBuzzerRuns.push(run);
    this.upsertLeaderboardEntry({ eventId: input.eventId, fanId: input.fanId, module: "beat_buzzer", score: input.score });
    return run;
  },
  submitPredictions(eventId: string, fanId: string, answers: { questionId: string; selectedAnswer: string }[]) {
    let total = 0;
    for (const answer of answers) {
      const question = predictionQuestions.find((item) => item.id === answer.questionId && item.eventId === eventId);
      if (!question) continue;
      const existing = predictionAnswers.find((item) => item.questionId === answer.questionId && item.fanId === fanId);
      if (existing) continue;
      const isCorrect = question.correctAnswer ? question.correctAnswer === answer.selectedAnswer : undefined;
      const pointsAwarded = isCorrect === true ? question.points : question.correctAnswer ? 0 : Math.max(2, Math.floor(question.points / 5));
      total += pointsAwarded;
      predictionAnswers.push({ questionId: answer.questionId, eventId, fanId, selectedAnswer: answer.selectedAnswer, isCorrect, pointsAwarded });
    }
    if (total > 0) this.upsertLeaderboardEntry({ eventId, fanId, module: "predictions", score: total });
    return { pointsAwarded: total };
  },
  submitVote(eventId: string, fanId: string, categoryId: string, playerId?: string, optionLabel?: string) {
    const existingIndex = votes.findIndex((vote) => vote.categoryId === categoryId && vote.fanId === fanId);
    const vote = { eventId, fanId, categoryId, playerId, optionLabel };
    if (existingIndex >= 0) votes[existingIndex] = vote;
    else votes.push(vote);
    return vote;
  },
  submitTrivia(eventId: string, fanId: string, questionId: string, selectedAnswer: string, responseTimeMs: number) {
    const question = triviaQuestions.find((item) => item.id === questionId && item.eventId === eventId);
    if (!question) return null;
    const isCorrect = question.correctAnswer === selectedAnswer;
    const speedBonus = Math.max(0, Math.ceil((question.timeLimitSeconds * 1000 - responseTimeMs) / 1000));
    const pointsAwarded = isCorrect ? 10 + speedBonus : 0;
    if (pointsAwarded) this.upsertLeaderboardEntry({ eventId, fanId, module: "trivia", score: pointsAwarded });
    return { isCorrect, pointsAwarded };
  },
  completeQuest(eventId: string, fanId: string, qrCode: string) {
    const mission = questMissions.find((item) => item.eventId === eventId && item.qrCode === qrCode);
    if (!mission) return null;
    const completionKey = `${mission.id}:${fanId}`;
    if (questCompletions.has(completionKey)) return { mission, alreadyCompleted: true, pointsAwarded: 0 };
    questCompletions.add(completionKey);
    this.upsertLeaderboardEntry({ eventId, fanId, module: "quest", score: mission.points });
    return { mission, alreadyCompleted: false, pointsAwarded: mission.points };
  },
  upsertLeaderboardEntry({ eventId, fanId, module, score }: { eventId: string; fanId: string; module: ModuleKey; score: number }) {
    const key = leaderboardKey(eventId, fanId, module);
    const existing = leaderboard.get(key);
    if (!existing || score > existing.score) {
      leaderboard.set(key, { eventId, fanId, nickname: fanNickname(fanId), module, score, updatedAt: new Date().toISOString() });
    }
    if (module !== "overall") this.recalculateOverall(eventId, fanId);
  },
  recalculateOverall(eventId: string, fanId: string) {
    const total = (["beat_buzzer", "predictions", "trivia", "quest"] as ModuleKey[]).reduce((sum, module) => {
      return sum + (leaderboard.get(leaderboardKey(eventId, fanId, module))?.score || 0);
    }, 0);
    leaderboard.set(leaderboardKey(eventId, fanId, "overall"), {
      eventId,
      fanId,
      nickname: fanNickname(fanId),
      module: "overall",
      score: total,
      updatedAt: new Date().toISOString(),
    });
  },
  getLeaderboard(eventId: string, module: ModuleKey = "overall") {
    return [...leaderboard.values()]
      .filter((entry) => entry.eventId === eventId && entry.module === module)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  },
  getPredictionResults(eventId: string) {
    return this.getPredictions(eventId).map((question) => {
      const answers = predictionAnswers.filter((answer) => answer.questionId === question.id);
      const total = answers.length || 1;
      return {
        question,
        results: question.options.map((option) => ({
          option,
          count: answers.filter((answer) => answer.selectedAnswer === option).length,
          percent: Math.round((answers.filter((answer) => answer.selectedAnswer === option).length / total) * 100),
        })),
      };
    });
  },
  getVoteResults(eventId: string) {
    return votingCategories.filter((category) => category.eventId === eventId).map((category) => {
      const categoryVotes = votes.filter((vote) => vote.categoryId === category.id);
      return {
        category,
        results: players.filter((player) => player.eventId === eventId).map((player) => ({
          player,
          count: categoryVotes.filter((vote) => vote.playerId === player.id).length,
        })).sort((a, b) => b.count - a.count),
      };
    });
  },
  getAnalytics(eventId: string) {
    const eventParticipants = [...participants].filter((value) => value.startsWith(`${eventId}:`)).length;
    const eventRuns = beatBuzzerRuns.filter((run) => run.eventId === eventId);
    const scores = eventRuns.map((run) => run.score);
    return {
      totalJoinedFans: eventParticipants,
      totalBeatBuzzerPlays: eventRuns.length + 3,
      averageBeatBuzzerScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 47,
      topBeatBuzzerScore: Math.max(52, ...scores),
      totalPredictionsSubmitted: predictionAnswers.filter((answer) => answer.eventId === eventId).length,
      totalTriviaAnswers: 0,
      triviaAccuracyRate: 0,
      totalMvpVotes: votes.filter((vote) => vote.eventId === eventId).length,
      totalQuestCompletions: [...questCompletions].length,
      sponsorMissionScans: [...questCompletions].filter((completion) => completion.startsWith("quest_1:")).length,
      mostActiveFans: this.getLeaderboard(eventId, "overall").slice(0, 5),
    };
  },
};

store.recalculateOverall(demoEvent.id, "fan_seed_1");
store.recalculateOverall(demoEvent.id, "fan_seed_2");
store.recalculateOverall(demoEvent.id, "fan_seed_3");
