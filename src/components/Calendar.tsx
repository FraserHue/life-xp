import { activities } from "../game/activities";
import { addDays, fromDayKey, toDayKey } from "../game/dates";
import type { Entry } from "../game/entries";

const DAYS_SHOWN = 28;

export default function Calendar({ entries, today }: { entries: Entry[]; today: string }) {
  // Oldest first, ending with today.
  const days = Array.from({ length: DAYS_SHOWN }, (_, i) =>
    addDays(today, i - DAYS_SHOWN + 1),
  );

  return (
    <section className="panel" aria-labelledby="calendar-title">
      <h2 id="calendar-title">Last 4 weeks</h2>

      <div className="calendar calendar-weekdays" aria-hidden>
        {days.slice(0, 7).map((day) => (
          <span key={day}>
            {fromDayKey(day).toLocaleDateString(undefined, { weekday: "short" })}
          </span>
        ))}
      </div>

      <ol className="calendar">
        {days.map((day) => {
          const done = activities.filter((activity) =>
            entries.some((e) => e.activityId === activity.id && toDayKey(e.at) === day),
          );
          const date = fromDayKey(day);
          return (
            <li key={day} data-done={done.length > 0} data-today={day === today}>
              <span aria-hidden>{date.getDate()}</span>
              <span className="visually-hidden">
                {date.toLocaleDateString(undefined, { day: "numeric", month: "long" })}:{" "}
                {done.map((a) => a.name).join(", ") || "nothing logged"}
              </span>
              <span className="calendar-dots" aria-hidden>
                {done.map((a) => (
                  <i key={a.id} style={{ background: a.color }} />
                ))}
              </span>
            </li>
          );
        })}
      </ol>

      <ul className="legend">
        {activities.map((a) => (
          <li key={a.id}>
            <i style={{ background: a.color }} /> {a.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
