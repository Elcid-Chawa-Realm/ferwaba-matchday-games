export type StatLine = {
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

export function calculateEfficiency(s: StatLine) {
  if (typeof s.efficiency === 'number') return s.efficiency;
  return (
    s.points -
    (s.fga - s.fgm) -
    (s.fta - s.ftm) +
    s.rebounds +
    s.assists +
    s.steals +
    s.blocks -
    s.turnovers
  );
}

export function multiplierForRole(role: 'NORMAL' | 'CAPTAIN' | 'X_FACTOR') {
  if (role === 'CAPTAIN') return 2;
  if (role === 'X_FACTOR') return 1.5;
  return 1;
}
