import { addDays } from "./dates";

// Rest days keep a streak alive without adding to it.
export function getCurrentStreak(active: Set<string>, rest: Set<string>, today: string): number {
  let streak = 0;
  let day = today;
  // Nothing logged yet today doesn't end the streak, so today may be empty.
  while (active.has(day) || rest.has(day) || day === today) {
    if (active.has(day)) streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function getBestStreak(active: Set<string>, rest: Set<string>): number {
  let best = 0;
  let run = 0;
  let previous = "";
  // Day keys are year-month-day, so alphabetical order is date order.
  for (const day of [...new Set([...active, ...rest])].sort()) {
    if (previous === "" || addDays(previous, 1) !== day) run = 0;
    if (active.has(day)) run++;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}
