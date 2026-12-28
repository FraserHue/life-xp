import type { AppData, Boss, BossGoal } from "./data";
import { addDays, startOfWeek, toDayKey } from "./dates";

// The goal for a week is the latest one set in or before that week.
export function getBoss(data: AppData, week: string): Boss | undefined {
  const key = Object.keys(data.bosses)
    .filter((k) => k <= week)
    .sort()
    .at(-1);
  return key === undefined ? undefined : data.bosses[key];
}

// The day of every session in a week that counts towards a goal, in order.
export function getHits(data: AppData, week: string, goal: BossGoal): string[] {
  const entries = goal === "focus" ? [] : data.entries;
  const focus = goal === "any" || goal === "focus" ? data.focusSessions : [];
  const nextWeek = addDays(week, 7);
  return [...entries.filter((e) => typeof goal === "string" || e.activityId === goal), ...focus]
    .map((session) => toDayKey(session.at))
    .filter((day) => day >= week && day < nextWeek)
    .sort();
}

// The days on which a boss was beaten, at most one per week.
export function getBossWins(data: AppData): string[] {
  const weeks = new Set(
    [...data.entries, ...data.focusSessions].map((s) => startOfWeek(toDayKey(s.at))),
  );
  const wins: string[] = [];
  for (const week of weeks) {
    const boss = getBoss(data, week);
    if (!boss) continue;
    const finishingBlow = getHits(data, week, boss.goal)[boss.target - 1];
    if (finishingBlow !== undefined) wins.push(finishingBlow);
  }
  return wins;
}

const names = [
  "Procrastighost",
  "The Snooze Snail",
  "Distraction Bug",
  "Autopilot 3000",
  "Deadline Reaper",
  "Couch Goblin",
];

// The same week always gets the same boss.
export function getBossIndex(week: string): number {
  const weekNumber = Math.round(Date.parse(week) / (7 * 24 * 60 * 60 * 1000));
  return ((weekNumber % names.length) + names.length) % names.length;
}

export function getBossName(week: string): string {
  return names[getBossIndex(week)];
}
