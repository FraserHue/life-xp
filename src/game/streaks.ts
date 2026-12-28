import { addDays } from "./dates";

// A Set is like C#'s HashSet: each day appears once and lookups are fast.

export function getCurrentStreak(days: Set<string>, today: string): number {
  // If nothing is logged yet today the streak is still alive, so start
  // counting from yesterday.
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function getBestStreak(days: Set<string>): number {
  let best = 0;
  let run = 0;
  let previous = "";
  // Day keys are year-month-day, so alphabetical order is date order.
  for (const day of [...days].sort()) {
    run = previous !== "" && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}
