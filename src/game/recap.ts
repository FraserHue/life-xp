import { getBossWins } from "./boss";
import type { AppData } from "./data";
import { toDayKey, weekDays } from "./dates";
import { getDayStatus } from "./days";
import type { Stats } from "./stats";

export type Recap = {
  days: { day: string; xp: number }[];
  xp: number;
  activities: number;
  focusMinutes: number;
  daysWon: number;
  bossBeaten: boolean;
  topActivity: string | undefined;
};

export function getRecap(data: AppData, stats: Stats, week: string, today: string): Recap {
  const keys = weekDays(week);
  const inWeek = (at: number) => keys.includes(toDayKey(at));
  const days = keys.map((day) => ({ day, xp: stats.xpByDay.get(day) ?? 0 }));
  const entries = data.entries.filter((entry) => inWeek(entry.at));

  const counts = data.activities
    .map(({ id, name }) => ({ name, count: entries.filter((e) => e.activityId === id).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);

  return {
    days,
    xp: days.reduce((sum, day) => sum + day.xp, 0),
    activities: entries.length,
    focusMinutes: data.focusSessions.filter((s) => inWeek(s.at)).reduce((sum, s) => sum + s.minutes, 0),
    daysWon: keys.filter((day) => getDayStatus(data.days[day], day, today) === "won").length,
    bossBeaten: getBossWins(data).some((day) => keys.includes(day)),
    topActivity: counts[0]?.name,
  };
}
