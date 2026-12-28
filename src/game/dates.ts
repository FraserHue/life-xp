// A "day key" is a day written as text, like "2026-03-09", in the user's own
// timezone. Don't swap this for date.toISOString(): that gives the day in UTC,
// so an evening gym session could land on the wrong day.
export function toDayKey(at: number | Date): string {
  const date = new Date(at);
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // months start at 0
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Moves by calendar days. Adding 24 hours instead would break twice a year,
// when the clocks change and a day is 23 or 25 hours long.
export function addDays(dayKey: string, amount: number): string {
  const date = fromDayKey(dayKey);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
}

// Weeks start on Monday. A week is named by its Monday's day key.
export function startOfWeek(dayKey: string): string {
  const weekday = (fromDayKey(dayKey).getDay() + 6) % 7; // Monday = 0
  return addDays(dayKey, -weekday);
}

export function weekDays(weekKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekKey, i));
}

// The current time of day, but on another day. Used for logging in the past.
export function nowOnDay(dayKey: string): number {
  const date = fromDayKey(dayKey);
  const now = new Date();
  date.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return date.getTime();
}

export function describeDay(day: string, today: string): string {
  if (day === today) return "Today";
  if (day === addDays(today, -1)) return "Yesterday";
  if (day === addDays(today, 1)) return "Tomorrow";
  return formatDay(day);
}

export function formatDay(day: string): string {
  return fromDayKey(day).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
