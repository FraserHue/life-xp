import { getBossWins } from "./boss";
import type { AppData } from "./data";
import { toDayKey } from "./dates";
import { getDayStatus } from "./days";
import {
  BOSS_XP,
  DAY_WON_XP,
  FOCUS_XP_PER_MINUTE,
  getLevel,
  QUEST_XP,
  TODO_XP,
  XP_PER_COIN,
  XP_PER_LEVEL,
} from "./rules";
import { getBestStreak, getCurrentStreak } from "./streaks";

export type Stats = {
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  coins: number;
  currentStreak: number;
  bestStreak: number;
  sessions: number;
  focusMinutes: number;
  daysWon: number;
  bossesBeaten: number;
  countByActivity: Map<number, number>; // activity id -> times logged
  mostActivitiesInOneDay: number;
  xpByDay: Map<string, number>;
};

// The heart of the app: everything you did goes in, everything the game shows
// comes out. Nothing calculated here is ever saved.
export function getStats(data: AppData, today: string): Stats {
  const xpByDay = new Map<string, number>();
  const active = new Set<string>();
  let totalXp = 0;

  // Every source of XP goes through here. A new source needs one more loop.
  function earn(day: string, xp: number) {
    totalXp += xp;
    active.add(day);
    xpByDay.set(day, (xpByDay.get(day) ?? 0) + xp);
  }

  const xpOfActivity = new Map(data.activities.map((a) => [a.id, a.xp]));
  const countByActivity = new Map<number, number>();
  const activitiesByDay = new Map<string, Set<number>>();
  for (const { activityId, at } of data.entries) {
    const day = toDayKey(at);
    earn(day, xpOfActivity.get(activityId) ?? 0);
    countByActivity.set(activityId, (countByActivity.get(activityId) ?? 0) + 1);
    activitiesByDay.set(day, (activitiesByDay.get(day) ?? new Set()).add(activityId));
  }

  let focusMinutes = 0;
  for (const { at, minutes } of data.focusSessions) {
    earn(toDayKey(at), minutes * FOCUS_XP_PER_MINUTE);
    focusMinutes += minutes;
  }

  let daysWon = 0;
  const rest = new Set<string>();
  for (const [dayKey, day] of Object.entries(data.days)) {
    const done = day.quests.filter((quest) => quest.done).length;
    if (done > 0) earn(dayKey, done * QUEST_XP);
    if (day.rest) rest.add(dayKey);
    if (getDayStatus(day, dayKey, today) === "won") {
      earn(dayKey, DAY_WON_XP);
      daysWon++;
    }
  }

  for (const { doneAt } of data.todos) {
    if (doneAt !== null) earn(toDayKey(doneAt), TODO_XP);
  }

  const bossWins = getBossWins(data);
  for (const day of bossWins) earn(day, BOSS_XP);

  const spent = data.purchases.reduce((sum, purchase) => sum + purchase.cost, 0);

  return {
    totalXp,
    level: getLevel(totalXp),
    xpIntoLevel: totalXp % XP_PER_LEVEL,
    coins: Math.floor(totalXp / XP_PER_COIN) - spent,
    currentStreak: getCurrentStreak(active, rest, today),
    bestStreak: getBestStreak(active, rest),
    sessions: data.entries.length + data.focusSessions.length,
    focusMinutes,
    daysWon,
    bossesBeaten: bossWins.length,
    countByActivity,
    mostActivitiesInOneDay: Math.max(0, ...[...activitiesByDay.values()].map((ids) => ids.size)),
    xpByDay,
  };
}

// Many blocks need the same stats at once, so remember the last answer.
let last: { data: AppData; today: string; stats: Stats } | undefined;

export function getCachedStats(data: AppData, today: string): Stats {
  if (last?.data !== data || last.today !== today) {
    last = { data, today, stats: getStats(data, today) };
  }
  return last.stats;
}
