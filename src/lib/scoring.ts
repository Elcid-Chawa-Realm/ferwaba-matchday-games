export const SCORE = {
  NORMAL_MAKE: 2,
  PERFECT_MAKE: 3,
  THREE_STREAK_BONUS: 5,
  FIVE_STREAK_BONUS: 10,
} as const;

export type ShotResult = "perfect" | "made" | "miss";

export function calculateShot(meterPosition: number): { result: ShotResult; points: number } {
  if (meterPosition >= 45 && meterPosition <= 55) {
    return { result: "perfect", points: SCORE.PERFECT_MAKE };
  }

  if (meterPosition >= 35 && meterPosition <= 65) {
    return { result: "made", points: SCORE.NORMAL_MAKE };
  }

  return { result: "miss", points: 0 };
}

export function streakBonus(streak: number) {
  if (streak === 5) return SCORE.FIVE_STREAK_BONUS;
  if (streak === 3) return SCORE.THREE_STREAK_BONUS;
  return 0;
}
