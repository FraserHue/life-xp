// Streaks and the calendar care about days, not exact times. A "day key" is a
// day written as text, like "2026-03-09", in the user's own timezone.
//
// Don't swap this for date.toISOString(): that gives the day in UTC, so an
// evening gym session could land on the wrong day.
export function toDayKey(at: number | Date): string {
  const date = new Date(at);
  const year = date.getFullYear();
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
