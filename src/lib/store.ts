import {
  BeatBuzzerRun,
  CatalogPlayer,
  Fan,
  GameEvent,
  LeaderboardEntry,
  ModuleKey,
  Player,
  PredictionAnswer,
  PredictionQuestion,
  QuestMission,
  Team,
  TriviaQuestion,
  Vote,
  VotingCategory,
} from "@/types/gameday";
import { makeId } from "./utils";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const demoEvent: GameEvent = {
  id: "event_demo2026",
  code: "DEMO2026",
  title: "FERWABA GameDay Demo",
  venue: "BK Arena",
  homeTeam: "REG BBC",
  awayTeam: "Patriots BBC",
  startTime: new Date("2026-08-15T18:00:00+02:00").toISOString(),
  estimatedDurationMinutes: 120,
  joinOpensAt: new Date("2026-08-15T17:30:00+02:00").toISOString(),
  joinClosesAt: new Date("2026-08-15T20:30:00+02:00").toISOString(),
  status: "live",
  sponsorName: "Digital Realm Entertainment",
  broadcastPartner: "Okapi Sports Network",
};

const players: Player[] = [
  {
    id: "p_1",
    eventId: demoEvent.id,
    teamName: "REG BBC",
    name: "Kenny Gasana",
    jerseyNumber: "10",
    position: "Guard",
  },
  {
    id: "p_2",
    eventId: demoEvent.id,
    teamName: "REG BBC",
    name: "Aime Ndizeye",
    jerseyNumber: "21",
    position: "Forward",
  },
  {
    id: "p_3",
    eventId: demoEvent.id,
    teamName: "Patriots BBC",
    name: "Aristide Mugabe",
    jerseyNumber: "8",
    position: "Guard",
  },
  {
    id: "p_4",
    eventId: demoEvent.id,
    teamName: "Patriots BBC",
    name: "Prince Ibeh",
    jerseyNumber: "34",
    position: "Center",
  },
];

const seedTeams: Team[] = [
  {
    id: "team_reg_bbc",
    name: "REG BBC",
    shortCode: "REG",
    city: "Kigali",
    createdAt: new Date().toISOString(),
  },
  {
    id: "team_patriots_bbc",
    name: "Patriots BBC",
    shortCode: "PAT",
    city: "Kigali",
    createdAt: new Date().toISOString(),
  },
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
  [
    "fan_seed_1",
    {
      id: "fan_seed_1",
      nickname: "Elcid",
      createdAt: new Date().toISOString(),
    },
  ],
  [
    "fan_seed_2",
    {
      id: "fan_seed_2",
      nickname: "KigaliHooper",
      createdAt: new Date().toISOString(),
    },
  ],
  [
    "fan_seed_3",
    {
      id: "fan_seed_3",
      nickname: "FanMVP",
      createdAt: new Date().toISOString(),
    },
  ],
]);

const participants = new Set<string>([
  `${demoEvent.id}:fan_seed_1`,
  `${demoEvent.id}:fan_seed_2`,
  `${demoEvent.id}:fan_seed_3`,
]);

const leaderboard = new Map<string, LeaderboardEntry>([
  [
    `${demoEvent.id}:fan_seed_1:beat_buzzer`,
    {
      eventId: demoEvent.id,
      fanId: "fan_seed_1",
      nickname: "Elcid",
      module: "beat_buzzer",
      score: 52,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    `${demoEvent.id}:fan_seed_2:beat_buzzer`,
    {
      eventId: demoEvent.id,
      fanId: "fan_seed_2",
      nickname: "KigaliHooper",
      module: "beat_buzzer",
      score: 47,
      updatedAt: new Date().toISOString(),
    },
  ],
  [
    `${demoEvent.id}:fan_seed_3:beat_buzzer`,
    {
      eventId: demoEvent.id,
      fanId: "fan_seed_3",
      nickname: "FanMVP",
      module: "beat_buzzer",
      score: 41,
      updatedAt: new Date().toISOString(),
    },
  ],
]);

const beatBuzzerRuns: BeatBuzzerRun[] = [];
const predictionAnswers: PredictionAnswer[] = [];
const votes: Vote[] = [
  {
    eventId: demoEvent.id,
    categoryId: "vote_mvp",
    fanId: "fan_seed_1",
    playerId: "p_1",
  },
  {
    eventId: demoEvent.id,
    categoryId: "vote_mvp",
    fanId: "fan_seed_2",
    playerId: "p_3",
  },
  {
    eventId: demoEvent.id,
    categoryId: "vote_mvp",
    fanId: "fan_seed_3",
    playerId: "p_1",
  },
];
const questCompletions = new Set<string>();
const dataDir = join(process.cwd(), ".data");
const eventsFile = join(dataDir, "events.json");
const teamsFile = join(dataDir, "teams.json");
const catalogPlayersFile = join(dataDir, "players.json");

function leaderboardKey(eventId: string, fanId: string, module: ModuleKey) {
  return `${eventId}:${fanId}:${module}`;
}

function fanNickname(fanId: string) {
  return fans.get(fanId)?.nickname || "Fan";
}

function teamCode(teamName: string) {
  const words = teamName
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "TEAM";
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function dateCode(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "DATE";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function normalizeEventCode(code: string) {
  return code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

function defaultJoinWindow(
  startTime: string,
  estimatedDurationMinutes: number,
) {
  const start = new Date(startTime);
  const opens = new Date(start.getTime() - 30 * 60 * 1000);
  const closes = new Date(
    start.getTime() + estimatedDurationMinutes * 60 * 1000,
  );

  return {
    joinOpensAt: opens.toISOString(),
    joinClosesAt: closes.toISOString(),
  };
}

function loadEvents() {
  if (!existsSync(eventsFile)) return [demoEvent];

  try {
    const parsed = JSON.parse(readFileSync(eventsFile, "utf8")) as GameEvent[];
    const hasDemo = parsed.some((event) => event.id === demoEvent.id);
    return hasDemo ? parsed : [demoEvent, ...parsed];
  } catch {
    return [demoEvent];
  }
}

function saveEvents(events: GameEvent[]) {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  writeFileSync(eventsFile, JSON.stringify(events, null, 2));
}

function loadJsonFile<T>(filePath: string, fallback: T) {
  if (!existsSync(filePath)) return fallback;

  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function saveJsonFile<T>(filePath: string, value: T) {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function mergeByName<T extends { name: string }>(
  seedItems: T[],
  localItems: T[],
) {
  const seen = new Set<string>();
  return [...seedItems, ...localItems].filter((item) => {
    const key = item.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const store = {
  get events() {
    return loadEvents();
  },
  generateEventCode(homeTeam: string, awayTeam: string, startTime: string) {
    const base =
      normalizeEventCode(
        `${teamCode(homeTeam)}-${teamCode(awayTeam)}-${dateCode(startTime)}`,
      ) || "GAMEDAY";
    let code = base;
    let suffix = 2;

    while (this.getEventByCode(code)) {
      code = `${base}-${suffix}`;
      suffix += 1;
    }

    return code;
  },
  createEvent(input: {
    title?: string;
    code?: string;
    venue: string;
    homeTeam: string;
    awayTeam: string;
    startTime: string;
    estimatedDurationMinutes: number;
    status: GameEvent["status"];
    sponsorName?: string;
    broadcastPartner?: string;
  }) {
    const eventCode = normalizeEventCode(
      input.code ||
        this.generateEventCode(input.homeTeam, input.awayTeam, input.startTime),
    );
    if (!eventCode) return { error: "Event code is required." };
    if (this.getEventByCode(eventCode))
      return { error: "Event code already exists." };

    const joinWindow = defaultJoinWindow(
      input.startTime,
      input.estimatedDurationMinutes,
    );
    const event: GameEvent = {
      id: makeId("event"),
      code: eventCode,
      title: input.title?.trim() || `${input.homeTeam} vs ${input.awayTeam}`,
      venue: input.venue,
      homeTeam: input.homeTeam,
      awayTeam: input.awayTeam,
      startTime: new Date(input.startTime).toISOString(),
      estimatedDurationMinutes: input.estimatedDurationMinutes,
      joinOpensAt: joinWindow.joinOpensAt,
      joinClosesAt: joinWindow.joinClosesAt,
      status: input.status,
      sponsorName: input.sponsorName?.trim() || "Digital Realm Entertainment",
      broadcastPartner:
        input.broadcastPartner?.trim() || "Okapi Sports Network",
    };

    saveEvents([event, ...this.events]);
    return { event };
  },
  updateEvent(
    eventId: string,
    input: Partial<Parameters<typeof this.createEvent>[0]>,
  ) {
    const current = this.getEvent(eventId);
    if (!current) return { error: "Event not found." };
    const next = { ...current, ...input };
    const joinWindow = defaultJoinWindow(
      next.startTime,
      next.estimatedDurationMinutes,
    );
    const event: GameEvent = {
      ...next,
      code: normalizeEventCode(next.code),
      title: next.title?.trim() || current.title,
      startTime: new Date(next.startTime).toISOString(),
      joinOpensAt: joinWindow.joinOpensAt,
      joinClosesAt: joinWindow.joinClosesAt,
      sponsorName: next.sponsorName?.trim() || current.sponsorName,
      broadcastPartner:
        next.broadcastPartner?.trim() || current.broadcastPartner,
    };
    if (
      event.code !== current.code &&
      this.events.some(
        (item) =>
          item.id !== eventId &&
          item.code.toLowerCase() === event.code.toLowerCase(),
      )
    ) {
      return { error: "Event code already exists." };
    }
    saveEvents(this.events.map((item) => (item.id === eventId ? event : item)));
    return { event };
  },
  deleteEvent(eventId: string) {
    if (!this.getEvent(eventId)) return { error: "Event not found." };
    saveEvents(this.events.filter((item) => item.id !== eventId));
    return { ok: true };
  },
  getEventByCode(code: string) {
    return this.events.find(
      (event) => event.code.toLowerCase() === code.toLowerCase(),
    );
  },
  getEvent(eventId: string) {
    return this.events.find((event) => event.id === eventId);
  },
  getTeams() {
    return mergeByName(seedTeams, loadJsonFile<Team[]>(teamsFile, []));
  },
  addTeam(input: { name: string; shortCode?: string; city?: string }) {
    const name = input.name.trim();
    if (!name) return { error: "Team name is required." };
    if (
      this.getTeams().some(
        (team) => team.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      return { error: "Team already exists." };
    }

    const team: Team = {
      id: makeId("team"),
      name,
      shortCode: (input.shortCode?.trim() || teamCode(name)).toUpperCase(),
      city: input.city?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    const localTeams = loadJsonFile<Team[]>(teamsFile, []);
    saveJsonFile(teamsFile, [team, ...localTeams]);
    return { team };
  },
  getCatalogPlayers() {
    return loadJsonFile<CatalogPlayer[]>(catalogPlayersFile, []);
  },
  addCatalogPlayer(input: {
    teamId: string;
    name: string;
    jerseyNumber?: string;
    position?: string;
  }) {
    const team = this.getTeams().find((item) => item.id === input.teamId);
    if (!team) return { error: "Team not found." };

    const name = input.name.trim();
    if (!name) return { error: "Player name is required." };

    const player: CatalogPlayer = {
      id: makeId("player"),
      teamId: team.id,
      teamName: team.name,
      name,
      jerseyNumber: input.jerseyNumber?.trim() || "",
      position: input.position?.trim() || "",
      createdAt: new Date().toISOString(),
    };

    const localPlayers = this.getCatalogPlayers();
    saveJsonFile(catalogPlayersFile, [player, ...localPlayers]);
    return { player };
  },
  getJoinState(event: GameEvent, now = new Date()) {
    if (event.status === "completed" || event.status === "archived") {
      return { canJoin: false, reason: "This GameDay event has ended." };
    }

    if (event.status === "draft") {
      return {
        canJoin: false,
        reason: "This GameDay event is still being prepared.",
      };
    }

    if (event.status === "live") {
      const closesAt = event.joinClosesAt
        ? new Date(event.joinClosesAt)
        : new Date(
            new Date(event.startTime).getTime() +
              event.estimatedDurationMinutes * 60 * 1000,
          );
      if (now > closesAt) {
        return { canJoin: false, reason: "This GameDay event has ended." };
      }
      return { canJoin: true, reason: "Live now." };
    }

    const opensAt = event.joinOpensAt
      ? new Date(event.joinOpensAt)
      : new Date(new Date(event.startTime).getTime() - 30 * 60 * 1000);
    const closesAt = event.joinClosesAt
      ? new Date(event.joinClosesAt)
      : new Date(
          new Date(event.startTime).getTime() +
            event.estimatedDurationMinutes * 60 * 1000,
        );

    if (now < opensAt) {
      return {
        canJoin: false,
        reason: `Join opens at ${opensAt.toLocaleString()}.`,
      };
    }

    if (now > closesAt) {
      return {
        canJoin: false,
        reason: "The fan participation window has closed.",
      };
    }

    return { canJoin: true, reason: "Join window is open." };
  },
  getPlayers(eventId: string) {
    const event = this.getEvent(eventId);
    const eventPlayers = players.filter((player) => player.eventId === eventId);
    if (!event) return eventPlayers;

    const matchupTeams = new Set([
      event.homeTeam.toLowerCase(),
      event.awayTeam.toLowerCase(),
    ]);
    const localEventPlayers = this.getCatalogPlayers()
      .filter((player) => matchupTeams.has(player.teamName.toLowerCase()))
      .map(
        (player): Player => ({
          id: player.id,
          eventId,
          teamName: player.teamName,
          name: player.name,
          jerseyNumber: player.jerseyNumber,
          position: player.position,
        }),
      );

    const existingIds = new Set(eventPlayers.map((player) => player.id));
    return [
      ...eventPlayers,
      ...localEventPlayers.filter((player) => !existingIds.has(player.id)),
    ];
  },
  getPredictions(eventId: string) {
    return predictionQuestions.filter(
      (question) => question.eventId === eventId && question.status !== "draft",
    );
  },
  getVotingCategories(eventId: string) {
    return votingCategories.filter(
      (category) => category.eventId === eventId && category.status !== "draft",
    );
  },
  getTrivia(eventId: string) {
    return triviaQuestions
      .filter((question) => question.eventId === eventId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  },
  getQuestMissions(eventId: string) {
    return questMissions.filter(
      (mission) => mission.eventId === eventId && mission.status !== "draft",
    );
  },
  joinFan(eventCode: string, nickname: string, deviceId?: string) {
    const event = this.getEventByCode(eventCode);
    if (!event) return null;
    const joinState = this.getJoinState(event);
    if (!joinState.canJoin) return { error: joinState.reason };

    const existing = [...fans.values()].find(
      (fan) => fan.deviceId === deviceId && deviceId,
    );
    const fan = existing || {
      id: makeId("fan"),
      nickname,
      deviceId,
      createdAt: new Date().toISOString(),
    };

    if (!existing) fans.set(fan.id, fan);
    participants.add(`${event.id}:${fan.id}`);
    return {
      fan: existing ? { ...fan, nickname: existing.nickname } : fan,
      event,
    };
  },
  submitBeatBuzzer(
    input: Omit<BeatBuzzerRun, "id" | "createdAt" | "durationSeconds"> & {
      durationSeconds?: number;
    },
  ) {
    const run: BeatBuzzerRun = {
      ...input,
      id: makeId("run"),
      durationSeconds: input.durationSeconds || 30,
      createdAt: new Date().toISOString(),
    };
    beatBuzzerRuns.push(run);
    this.upsertLeaderboardEntry({
      eventId: input.eventId,
      fanId: input.fanId,
      module: "beat_buzzer",
      score: input.score,
    });
    return run;
  },
  submitPredictions(
    eventId: string,
    fanId: string,
    answers: { questionId: string; selectedAnswer: string }[],
  ) {
    let total = 0;
    for (const answer of answers) {
      const question = predictionQuestions.find(
        (item) => item.id === answer.questionId && item.eventId === eventId,
      );
      if (!question) continue;
      const existing = predictionAnswers.find(
        (item) => item.questionId === answer.questionId && item.fanId === fanId,
      );
      if (existing) continue;
      const isCorrect = question.correctAnswer
        ? question.correctAnswer === answer.selectedAnswer
        : undefined;
      const pointsAwarded =
        isCorrect === true
          ? question.points
          : question.correctAnswer
            ? 0
            : Math.max(2, Math.floor(question.points / 5));
      total += pointsAwarded;
      predictionAnswers.push({
        questionId: answer.questionId,
        eventId,
        fanId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        pointsAwarded,
      });
    }
    if (total > 0)
      this.upsertLeaderboardEntry({
        eventId,
        fanId,
        module: "predictions",
        score: total,
      });
    return { pointsAwarded: total };
  },
  submitVote(
    eventId: string,
    fanId: string,
    categoryId: string,
    playerId?: string,
    optionLabel?: string,
  ) {
    const existingIndex = votes.findIndex(
      (vote) => vote.categoryId === categoryId && vote.fanId === fanId,
    );
    const vote = { eventId, fanId, categoryId, playerId, optionLabel };
    if (existingIndex >= 0) votes[existingIndex] = vote;
    else votes.push(vote);
    return vote;
  },
  submitTrivia(
    eventId: string,
    fanId: string,
    questionId: string,
    selectedAnswer: string,
    responseTimeMs: number,
  ) {
    const question = triviaQuestions.find(
      (item) => item.id === questionId && item.eventId === eventId,
    );
    if (!question) return null;
    const isCorrect = question.correctAnswer === selectedAnswer;
    const speedBonus = Math.max(
      0,
      Math.ceil((question.timeLimitSeconds * 1000 - responseTimeMs) / 1000),
    );
    const pointsAwarded = isCorrect ? 10 + speedBonus : 0;
    if (pointsAwarded)
      this.upsertLeaderboardEntry({
        eventId,
        fanId,
        module: "trivia",
        score: pointsAwarded,
      });
    return { isCorrect, pointsAwarded };
  },
  completeQuest(eventId: string, fanId: string, qrCode: string) {
    const mission = questMissions.find(
      (item) => item.eventId === eventId && item.qrCode === qrCode,
    );
    if (!mission) return null;
    const completionKey = `${mission.id}:${fanId}`;
    if (questCompletions.has(completionKey))
      return { mission, alreadyCompleted: true, pointsAwarded: 0 };
    questCompletions.add(completionKey);
    this.upsertLeaderboardEntry({
      eventId,
      fanId,
      module: "quest",
      score: mission.points,
    });
    return { mission, alreadyCompleted: false, pointsAwarded: mission.points };
  },
  upsertLeaderboardEntry({
    eventId,
    fanId,
    module,
    score,
  }: {
    eventId: string;
    fanId: string;
    module: ModuleKey;
    score: number;
  }) {
    const key = leaderboardKey(eventId, fanId, module);
    const existing = leaderboard.get(key);
    if (!existing || score > existing.score) {
      leaderboard.set(key, {
        eventId,
        fanId,
        nickname: fanNickname(fanId),
        module,
        score,
        updatedAt: new Date().toISOString(),
      });
    }
    if (module !== "overall") this.recalculateOverall(eventId, fanId);
  },
  recalculateOverall(eventId: string, fanId: string) {
    const total = (
      ["beat_buzzer", "predictions", "trivia", "quest"] as ModuleKey[]
    ).reduce((sum, module) => {
      return (
        sum +
        (leaderboard.get(leaderboardKey(eventId, fanId, module))?.score || 0)
      );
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
      const answers = predictionAnswers.filter(
        (answer) => answer.questionId === question.id,
      );
      const total = answers.length || 1;
      return {
        question,
        results: question.options.map((option) => ({
          option,
          count: answers.filter((answer) => answer.selectedAnswer === option)
            .length,
          percent: Math.round(
            (answers.filter((answer) => answer.selectedAnswer === option)
              .length /
              total) *
              100,
          ),
        })),
      };
    });
  },
  getVoteResults(eventId: string) {
    return votingCategories
      .filter((category) => category.eventId === eventId)
      .map((category) => {
        const categoryVotes = votes.filter(
          (vote) => vote.categoryId === category.id,
        );
        return {
          category,
          results: this.getPlayers(eventId)
            .map((player) => ({
              player,
              count: categoryVotes.filter((vote) => vote.playerId === player.id)
                .length,
            }))
            .sort((a, b) => b.count - a.count),
        };
      });
  },
  getAnalytics(eventId: string) {
    const eventParticipants = [...participants].filter((value) =>
      value.startsWith(`${eventId}:`),
    ).length;
    const eventRuns = beatBuzzerRuns.filter((run) => run.eventId === eventId);
    const scores = eventRuns.map((run) => run.score);
    return {
      totalJoinedFans: eventParticipants,
      totalBeatBuzzerPlays: eventRuns.length + 3,
      averageBeatBuzzerScore: scores.length
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 47,
      topBeatBuzzerScore: Math.max(52, ...scores),
      totalPredictionsSubmitted: predictionAnswers.filter(
        (answer) => answer.eventId === eventId,
      ).length,
      totalTriviaAnswers: 0,
      triviaAccuracyRate: 0,
      totalMvpVotes: votes.filter((vote) => vote.eventId === eventId).length,
      totalQuestCompletions: [...questCompletions].length,
      sponsorMissionScans: [...questCompletions].filter((completion) =>
        completion.startsWith("quest_1:"),
      ).length,
      mostActiveFans: this.getLeaderboard(eventId, "overall").slice(0, 5),
    };
  },
};

store.recalculateOverall(demoEvent.id, "fan_seed_1");
store.recalculateOverall(demoEvent.id, "fan_seed_2");
store.recalculateOverall(demoEvent.id, "fan_seed_3");
