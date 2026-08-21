import { createAdminClient } from "@/lib/supabase/admin";
import { store } from "@/lib/store";
import {
  BeatBuzzerRun,
  EventStatus,
  GameEvent,
  LeaderboardEntry,
  ModuleKey,
} from "@/types/gameday";

type EventRow = {
  id: string;
  code: string;
  title: string;
  venue: string | null;
  home_team: string;
  away_team: string;
  start_time: string | null;
  estimated_duration_minutes: number | null;
  join_opens_at: string | null;
  join_closes_at: string | null;
  status: EventStatus;
  sponsor_name: string | null;
  sponsor_logo_url: string | null;
  broadcast_partner: string | null;
};

type LeaderboardRow = {
  event_id: string;
  fan_id: string;
  module: ModuleKey;
  score: number;
  updated_at: string;
};

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

function adminClient() {
  if (!isSupabaseConfigured()) return null;

  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

function toEvent(row: EventRow): GameEvent {
  const startTime = row.start_time || new Date().toISOString();
  const duration = row.estimated_duration_minutes || 120;

  return {
    id: row.id,
    code: row.code,
    title: row.title,
    venue: row.venue || "",
    homeTeam: row.home_team,
    awayTeam: row.away_team,
    startTime,
    estimatedDurationMinutes: duration,
    joinOpensAt: row.join_opens_at || undefined,
    joinClosesAt: row.join_closes_at || undefined,
    status: row.status,
    sponsorName: row.sponsor_name || "Digital Realm Entertainment",
    sponsorLogoUrl: row.sponsor_logo_url || undefined,
    broadcastPartner: row.broadcast_partner || undefined,
  };
}

function eventInsert(input: {
  title?: string;
  code?: string;
  venue: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  estimatedDurationMinutes: number;
  status: EventStatus;
  sponsorName?: string;
  broadcastPartner?: string;
}) {
  const start = new Date(input.startTime);
  const joinOpensAt = new Date(start.getTime() - 30 * 60 * 1000).toISOString();
  const joinClosesAt = new Date(
    start.getTime() + input.estimatedDurationMinutes * 60 * 1000,
  ).toISOString();

  return {
    code:
      input.code ||
      store.generateEventCode(input.homeTeam, input.awayTeam, input.startTime),
    title: input.title?.trim() || `${input.homeTeam} vs ${input.awayTeam}`,
    venue: input.venue,
    home_team: input.homeTeam,
    away_team: input.awayTeam,
    start_time: start.toISOString(),
    estimated_duration_minutes: input.estimatedDurationMinutes,
    join_opens_at: joinOpensAt,
    join_closes_at: joinClosesAt,
    status: input.status,
    sponsor_name: input.sponsorName?.trim() || "Digital Realm Entertainment",
    broadcast_partner: input.broadcastPartner?.trim() || "Okapi Sports Network",
  };
}

function getJoinState(event: GameEvent, now = new Date()) {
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

  if (now < opensAt)
    return {
      canJoin: false,
      reason: `Join opens at ${opensAt.toLocaleString()}.`,
    };
  if (now > closesAt)
    return {
      canJoin: false,
      reason: "The fan participation window has closed.",
    };

  return { canJoin: true, reason: "Join window is open." };
}

export const data = {
  isSupabaseConfigured,

  getJoinState,

  async getEvents() {
    const supabase = adminClient();
    if (!supabase) return store.events;

    const { data: rows, error } = await supabase
      .from("events")
      .select("*")
      .order("start_time", { ascending: false });

    if (error || !rows) return store.events;
    return (rows as EventRow[]).map(toEvent);
  },

  async getEvent(eventId: string) {
    const supabase = adminClient();
    if (!supabase) return store.getEvent(eventId);

    const { data: row, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId)
      .maybeSingle();

    if (error || !row) return store.getEvent(eventId);
    return toEvent(row as EventRow);
  },

  async getEventByCode(code: string) {
    const supabase = adminClient();
    if (!supabase) return store.getEventByCode(code);

    const { data: row, error } = await supabase
      .from("events")
      .select("*")
      .ilike("code", code)
      .maybeSingle();

    if (error || !row) return store.getEventByCode(code);
    return toEvent(row as EventRow);
  },

  async createEvent(input: Parameters<typeof store.createEvent>[0]) {
    const supabase = adminClient();
    if (!supabase) return store.createEvent(input);

    const insert = eventInsert(input);
    const { data: row, error } = await supabase
      .from("events")
      .insert(insert)
      .select("*")
      .single();

    if (error || !row) {
      if (error?.code === "23505")
        return { error: "Event code already exists." };
      return store.createEvent(input);
    }

    return { event: toEvent(row as EventRow) };
  },

  async updateEvent(
    eventId: string,
    input: Partial<Parameters<typeof store.createEvent>[0]>,
  ) {
    const supabase = adminClient();
    if (!supabase) return store.updateEvent(eventId, input);
    const current = await this.getEvent(eventId);
    if (!current) return { error: "Event not found." };
    const next = { ...current, ...input };
    const update = eventInsert(next);
    const { data: row, error } = await supabase
      .from("events")
      .update(update)
      .eq("id", eventId)
      .select("*")
      .single();
    if (error || !row)
      return {
        error:
          error?.code === "23505"
            ? "Event code already exists."
            : (error?.message ?? "Could not update event."),
      };
    return { event: toEvent(row as EventRow) };
  },

  async deleteEvent(eventId: string) {
    const supabase = adminClient();
    if (!supabase) return store.deleteEvent(eventId);
    const { error } = await supabase.from("events").delete().eq("id", eventId);
    if (error) return { error: error.message };
    return { ok: true };
  },

  async joinFan(eventCode: string, nickname: string, deviceId?: string) {
    const event = await this.getEventByCode(eventCode);
    if (!event) return null;

    const joinState = getJoinState(event);
    if (!joinState.canJoin) return { error: joinState.reason };

    const supabase = adminClient();
    if (!supabase) return store.joinFan(eventCode, nickname, deviceId);

    let fanId: string | undefined;
    let existingNickname: string | undefined;
    if (deviceId) {
      const { data: existingFan } = await supabase
        .from("fans")
        .select("id,nickname")
        .eq("device_id", deviceId)
        .maybeSingle();
      fanId = existingFan?.id;
      existingNickname = existingFan?.nickname;
    }

    if (!fanId) {
      const { data: fan, error } = await supabase
        .from("fans")
        .insert({ nickname, device_id: deviceId })
        .select("id")
        .single();

      if (error || !fan) return store.joinFan(eventCode, nickname, deviceId);
      fanId = fan.id;
    }

    await supabase
      .from("event_participants")
      .upsert(
        { event_id: event.id, fan_id: fanId },
        { onConflict: "event_id,fan_id" },
      );

    const savedNickname = existingNickname ?? nickname;
    return {
      fan: {
        id: fanId,
        nickname: savedNickname,
        deviceId,
        createdAt: new Date().toISOString(),
      },
      event,
    };
  },

  async submitBeatBuzzer(
    input: Omit<BeatBuzzerRun, "id" | "createdAt" | "durationSeconds"> & {
      durationSeconds?: number;
    },
  ) {
    const supabase = adminClient();
    if (!supabase) return store.submitBeatBuzzer(input);

    const runPayload = {
      event_id: input.eventId,
      fan_id: input.fanId,
      score: input.score,
      shots_taken: input.shotsTaken,
      shots_made: input.shotsMade,
      perfect_shots: input.perfectShots,
      max_streak: input.maxStreak,
      duration_seconds: input.durationSeconds || 30,
      metadata: input.metadata || {},
    };

    const { data: run, error } = await supabase
      .from("beat_buzzer_runs")
      .insert(runPayload)
      .select("*")
      .single();

    if (error || !run) return store.submitBeatBuzzer(input);

    await supabase.from("game_sessions").insert({
      event_id: input.eventId,
      fan_id: input.fanId,
      module: "beat_buzzer",
      score: input.score,
      metadata: input.metadata || {},
    });

    await this.upsertLeaderboardEntry({
      eventId: input.eventId,
      fanId: input.fanId,
      module: "beat_buzzer",
      score: input.score,
    });

    return {
      id: run.id,
      eventId: run.event_id,
      fanId: run.fan_id,
      score: run.score,
      shotsTaken: run.shots_taken,
      shotsMade: run.shots_made,
      perfectShots: run.perfect_shots,
      maxStreak: run.max_streak,
      durationSeconds: run.duration_seconds,
      createdAt: run.created_at,
    };
  },

  async upsertLeaderboardEntry(input: {
    eventId: string;
    fanId: string;
    module: ModuleKey;
    score: number;
  }) {
    const supabase = adminClient();
    if (!supabase) {
      store.upsertLeaderboardEntry(input);
      return;
    }

    const { data: existing } = await supabase
      .from("leaderboard_entries")
      .select("score")
      .eq("event_id", input.eventId)
      .eq("fan_id", input.fanId)
      .eq("module", input.module)
      .maybeSingle();

    if (!existing || input.score > existing.score) {
      await supabase.from("leaderboard_entries").upsert(
        {
          event_id: input.eventId,
          fan_id: input.fanId,
          module: input.module,
          score: input.score,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "event_id,fan_id,module" },
      );
    }

    if (input.module !== "overall") {
      const modules: ModuleKey[] = [
        "beat_buzzer",
        "predictions",
        "trivia",
        "quest",
      ];
      const { data: rows } = await supabase
        .from("leaderboard_entries")
        .select("score,module")
        .eq("event_id", input.eventId)
        .eq("fan_id", input.fanId)
        .in("module", modules);

      const overall = (rows || []).reduce(
        (total, row) => total + (row.score || 0),
        0,
      );
      await supabase.from("leaderboard_entries").upsert(
        {
          event_id: input.eventId,
          fan_id: input.fanId,
          module: "overall",
          score: overall,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "event_id,fan_id,module" },
      );
    }
  },

  async getLeaderboard(eventId: string, module: ModuleKey = "overall") {
    const supabase = adminClient();
    if (!supabase) return store.getLeaderboard(eventId, module);

    const { data: rows, error } = await supabase
      .from("leaderboard_entries")
      .select("event_id,fan_id,module,score,updated_at")
      .eq("event_id", eventId)
      .eq("module", module)
      .order("score", { ascending: false })
      .limit(20);

    if (error || !rows) return store.getLeaderboard(eventId, module);

    const fanIds = [
      ...new Set((rows as LeaderboardRow[]).map((row) => row.fan_id)),
    ];
    const { data: fanRows } = fanIds.length
      ? await supabase.from("fans").select("id,nickname").in("id", fanIds)
      : { data: [] };
    const nicknames = new Map(
      (fanRows || []).map((fan) => [fan.id, fan.nickname]),
    );

    return (rows as LeaderboardRow[]).map(
      (row): LeaderboardEntry => ({
        eventId: row.event_id,
        fanId: row.fan_id,
        nickname: nicknames.get(row.fan_id) || "Fan",
        module: row.module,
        score: row.score,
        updatedAt: row.updated_at,
      }),
    );
  },
};
