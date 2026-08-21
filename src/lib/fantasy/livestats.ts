export type NormalizedPlayer = {
  externalId: string;
  teamExternalId: string;
  teamName: string;
  name: string;
  jersey?: string;
};

export type NormalizedStat = {
  playerExternalId: string;
  points: number;
  fgm: number;
  fga: number;
  ftm: number;
  fta: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  efficiency?: number | null;
};

export type NormalizedLiveStats = {
  gameExternalId: string;
  players: NormalizedPlayer[];
  stats: NormalizedStat[];
  raw: unknown;
};

const n = (v: unknown) => Number(v ?? 0) || 0;
const s = (v: unknown) => String(v ?? '').trim();

export function extractGameId(urlOrId: string) {
  const match = urlOrId.match(/\/(\d+)\/?(?:\?.*)?$/);
  return match?.[1] ?? urlOrId.trim();
}

export async function fetchLiveStats(urlOrId: string) {
  const gameId = extractGameId(urlOrId);
  const url = `https://fibalivestats.dcd.shared.geniussports.com/data/${gameId}/data.json`;
  const res = await fetch(url, { cache: 'no-store', headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`LiveStats request failed (${res.status})`);
  return normalizeLiveStats(await res.json(), gameId);
}

export function normalizeLiveStats(raw: any, gameId = 'manual'): NormalizedLiveStats {
  const players: NormalizedPlayer[] = [];
  const stats: NormalizedStat[] = [];
  const teams = raw?.tm ?? raw?.teams ?? {};

  for (const [teamKey, teamRaw] of Object.entries<any>(teams)) {
    const team = teamRaw?.team ?? teamRaw ?? {};
    const teamExternalId = s(team?.teamId ?? team?.id ?? teamKey);
    const teamName = s(team?.name ?? team?.teamName ?? team?.shortName ?? `Team ${teamKey}`);
    const playerMap = team?.pl ?? team?.players ?? {};

    for (const [playerKey, pRaw] of Object.entries<any>(playerMap)) {
      const p = pRaw?.player ?? pRaw ?? {};
      const externalId = s(p?.personId ?? p?.playerId ?? p?.id ?? playerKey);
      const name = s(p?.name ?? p?.displayName ?? `${p?.firstName ?? ''} ${p?.familyName ?? p?.lastName ?? ''}`);
      if (!externalId || !name) continue;

      players.push({
        externalId,
        teamExternalId,
        teamName,
        name,
        jersey: s(p?.shirtNumber ?? p?.jerseyNumber ?? p?.number) || undefined,
      });

      stats.push({
        playerExternalId: externalId,
        points: n(p?.sPoints ?? p?.points),
        fgm: n(p?.sFieldGoalsMade ?? p?.fieldGoalsMade),
        fga: n(p?.sFieldGoalsAttempted ?? p?.fieldGoalsAttempted),
        ftm: n(p?.sFreeThrowsMade ?? p?.freeThrowsMade),
        fta: n(p?.sFreeThrowsAttempted ?? p?.freeThrowsAttempted),
        rebounds: n(p?.sReboundsTotal ?? p?.reboundsTotal ?? p?.rebounds),
        assists: n(p?.sAssists ?? p?.assists),
        steals: n(p?.sSteals ?? p?.steals),
        blocks: n(p?.sBlocks ?? p?.blocks),
        turnovers: n(p?.sTurnovers ?? p?.turnovers),
        efficiency: p?.sEfficiency == null ? null : n(p.sEfficiency),
      });
    }
  }

  if (!players.length) throw new Error('No players found. Save the LiveStats data.json and use the upload fallback.');
  return { gameExternalId: gameId, players, stats, raw };
}
