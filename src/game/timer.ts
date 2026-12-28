import type { AppData, Timer } from "./data";

// The timer never counts ticks. It stores when it started and compares that
// with the clock, so it stays right when the browser slows down or stops
// timers in a background tab, or when the page is closed and reopened.

export function getElapsedMs(timer: Timer, now: number): number {
  const running = timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince);
  return Math.min(timer.elapsedMs + running, timer.minutes * 60_000);
}

export function isFinished(timer: Timer, now: number): boolean {
  return getElapsedMs(timer, now) >= timer.minutes * 60_000;
}

export function pauseTimer(timer: Timer, now: number): Timer {
  return { ...timer, elapsedMs: getElapsedMs(timer, now), runningSince: null };
}

// Ends the timer and records the whole minutes that were completed.
export function completeTimer(data: AppData, now: number): AppData {
  const { timer } = data;
  if (!timer) return data;
  const minutes = Math.floor(getElapsedMs(timer, now) / 60_000);
  // If it ran out while the page was closed, count it when it really ended.
  const endedAt =
    timer.runningSince === null
      ? now
      : Math.min(now, timer.runningSince + timer.minutes * 60_000 - timer.elapsedMs);
  // Same id as the timer, so two open tabs can't record the session twice.
  const alreadySaved = data.focusSessions.some((session) => session.id === timer.id);
  if (minutes < 1 || alreadySaved) return { ...data, timer: null };
  return {
    ...data,
    timer: null,
    focusSessions: [...data.focusSessions, { id: timer.id, at: endedAt, minutes }],
  };
}

export function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
