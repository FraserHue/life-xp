import { useEffect } from "react";
import { completeTimer, formatClock, getElapsedMs, isFinished } from "../game/timer";
import { act, updateData, useData } from "../store/dataStore";

// Stops the timer and pays out XP for the whole minutes completed.
export function finishTimer() {
  const now = Date.now();
  const { timer, focusSessions } = useData.getState();
  if (!timer) return;
  const next = completeTimer(useData.getState(), now);
  const earnedSomething = next.focusSessions.length > focusSessions.length;
  if (!earnedSomething) {
    updateData((data) => completeTimer(data, now));
    return;
  }
  act(
    "Focus session",
    (data) => completeTimer(data, now),
    (data) => ({ ...data, focusSessions: data.focusSessions.filter((s) => s.id !== timer.id) }),
  );
}

// Runs for the whole app, so the timer finishes even when its block isn't on
// the current tab, and counts a session that ended while the page was closed.
export function useFocusTimer() {
  const timer = useData((data) => data.timer);

  useEffect(() => {
    if (!timer) return;
    const check = () => {
      const now = Date.now();
      if (isFinished(timer, now)) finishTimer();
      else document.title = `${formatClock(timer.minutes * 60_000 - getElapsedMs(timer, now))} · Life XP`;
    };
    check();
    const interval = setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
      document.title = "Life XP";
    };
  }, [timer]);
}
