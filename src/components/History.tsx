import { Trash2 } from "lucide-react";
import { useState } from "react";
import { findActivity } from "../game/activities";
import { addDays, fromDayKey, toDayKey } from "../game/dates";
import type { Entry } from "../game/entries";

const DAYS_AT_FIRST = 7;

type Props = {
  entries: Entry[];
  today: string;
  onDelete: (entry: Entry) => void;
};

export default function History({ entries, today, onDelete }: Props) {
  const [showAll, setShowAll] = useState(false);

  // Group by day, newest first. A Map remembers the order things were added.
  const entriesByDay = new Map<string, Entry[]>();
  for (const entry of [...entries].sort((a, b) => b.at - a.at)) {
    const day = toDayKey(entry.at);
    entriesByDay.set(day, [...(entriesByDay.get(day) ?? []), entry]);
  }

  const days = [...entriesByDay];
  const visibleDays = showAll ? days : days.slice(0, DAYS_AT_FIRST);

  return (
    <section className="panel" aria-labelledby="history-title">
      <h2 id="history-title">History</h2>

      {days.length === 0 && (
        <p className="muted">Nothing here yet. Tap an activity above to earn your first XP.</p>
      )}

      {visibleDays.map(([day, dayEntries]) => (
        <div key={day} className="history-day">
          <h3>{describeDay(day, today)}</h3>
          <ul>
            {dayEntries.map((entry) => (
              <HistoryRow key={entry.id} entry={entry} onDelete={onDelete} />
            ))}
          </ul>
        </div>
      ))}

      {days.length > visibleDays.length && (
        <button className="text-button" onClick={() => setShowAll(true)}>
          Show all {days.length} days
        </button>
      )}
    </section>
  );
}

function HistoryRow({ entry, onDelete }: { entry: Entry; onDelete: (entry: Entry) => void }) {
  const activity = findActivity(entry.activityId);
  const name = activity?.name ?? "Removed activity";
  const Icon = activity?.icon;

  return (
    <li className="history-row">
      <span className="history-icon" style={{ background: activity?.color }}>
        {Icon && <Icon aria-hidden />}
      </span>
      <span className="history-name">{name}</span>
      <span className="muted">+{activity?.xp ?? 0} XP</span>
      <button className="icon-button" aria-label={`Delete ${name}`} onClick={() => onDelete(entry)}>
        <Trash2 aria-hidden />
      </button>
    </li>
  );
}

function describeDay(day: string, today: string): string {
  if (day === today) return "Today";
  if (day === addDays(today, -1)) return "Yesterday";
  return fromDayKey(day).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
