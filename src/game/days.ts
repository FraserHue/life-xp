import { emptyDay, getDay, type AppData, type Day } from "./data";

export type DayStatus = "none" | "planned" | "won" | "partly" | "missed" | "rest";

export function getDayStatus(day: Day | undefined, dayKey: string, today: string): DayStatus {
  if (!day) return "none";
  const done = day.quests.filter((quest) => quest.done).length;
  if (done > 0 && done === day.quests.length) return "won";
  if (day.rest) return "rest";
  if (day.quests.length === 0) return "none";
  if (done > 0) return "partly";
  return dayKey < today ? "missed" : "planned";
}

export function changeDay(data: AppData, dayKey: string, change: Partial<Day>): AppData {
  const day = { ...emptyDay, ...getDay(data, dayKey), ...change };
  return { ...data, days: { ...data.days, [dayKey]: day } };
}

export function setQuestDone(data: AppData, dayKey: string, id: string, done: boolean): AppData {
  const quests = getDay(data, dayKey).quests.map((quest) =>
    quest.id === id ? { ...quest, done } : quest,
  );
  return changeDay(data, dayKey, { quests });
}
