import { useEffect, useState } from "react";
import { toDayKey } from "../game/dates";

// Today's day key, kept correct when the app stays open past midnight.
export function useToday(): string {
  const [today, setToday] = useState(() => toDayKey(Date.now()));

  useEffect(() => {
    function refresh() {
      setToday(toDayKey(Date.now()));
    }
    const timer = setInterval(refresh, 60_000);
    // Phones pause timers in the background, so also check on return.
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return today;
}
