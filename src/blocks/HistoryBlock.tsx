import { History } from "lucide-react";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import SessionList, { type Session } from "../components/SessionList";
import { describeDay, toDayKey } from "../game/dates";
import { useToday } from "../hooks/useToday";
import { useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

const DAYS_AT_FIRST = 5;

function HistoryBlock() {
  const { entries, focusSessions } = useData();
  const today = useToday();
  const [showAll, setShowAll] = useState(false);

  const byDay = new Map<string, Session[]>();
  for (const session of [...entries, ...focusSessions]) {
    const day = toDayKey(session.at);
    byDay.set(day, [...(byDay.get(day) ?? []), session]);
  }
  const days = [...byDay].sort(([a], [b]) => b.localeCompare(a));
  const visible = showAll ? days : days.slice(0, DAYS_AT_FIRST);

  if (days.length === 0) {
    return (
      <EmptyState icon="footprints" title="Your story starts here">
        <p>Log an activity or finish a focus session and it shows up here.</p>
      </EmptyState>
    );
  }

  return (
    <>
      <div className="history">
        {visible.map(([day, sessions]) => (
          <div key={day}>
            <h3>{describeDay(day, today)}</h3>
            <SessionList sessions={sessions} />
          </div>
        ))}
      </div>
      {days.length > DAYS_AT_FIRST && (
        <button className="button" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show less" : `Show all ${days.length} days`}
        </button>
      )}
    </>
  );
}

export default defineBlock({
  name: "History",
  description: "Everything you've logged, day by day",
  icon: History,
  defaultSize: "medium",
  Component: HistoryBlock,
});
