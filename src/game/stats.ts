import { findActivity } from "./activities";
import { toDayKey } from "./dates";
import type { Entry } from "./entries";
import { getLevel, XP_PER_LEVEL } from "./levels";
import { getBestStreak, getCurrentStreak } from "./streaks";

export type Stats = {
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  currentStreak: number;
  bestStreak: number;
  totalEntries: number;
  countByActivity: Map<number, number>; // activity id -> times logged
  mostActivitiesInOneDay: number;
};

// The heart of the app: entries in, everything on screen out.
// "today" is passed in, rather than read from the clock, so tests can pick it.
export function getStats(entries: Entry[], today: string): Stats {
  let totalXp = 0;
  const countByActivity = new Map<number, number>();
  const activitiesByDay = new Map<string, Set<number>>();

  for (const entry of entries) {
    totalXp += findActivity(entry.activityId)?.xp ?? 0;

    const count = countByActivity.get(entry.activityId) ?? 0;
    countByActivity.set(entry.activityId, count + 1);

    const day = toDayKey(entry.at);
    const doneThatDay = activitiesByDay.get(day) ?? new Set<number>();
    doneThatDay.add(entry.activityId);
    activitiesByDay.set(day, doneThatDay);
  }

  const days = new Set(activitiesByDay.keys());

  return {
    totalXp,
    level: getLevel(totalXp),
    xpIntoLevel: totalXp % XP_PER_LEVEL,
    currentStreak: getCurrentStreak(days, today),
    bestStreak: getBestStreak(days),
    totalEntries: entries.length,
    countByActivity,
    mostActivitiesInOneDay: Math.max(
      0,
      ...[...activitiesByDay.values()].map((done) => done.size),
    ),
  };
}
