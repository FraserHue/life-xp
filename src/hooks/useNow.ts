import { useEffect, useState } from "react";

// The current time, refreshed every so often and when you return to the page.
export function useNow(everyMs: number, enabled = true): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, everyMs);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [everyMs, enabled]);

  return now;
}
