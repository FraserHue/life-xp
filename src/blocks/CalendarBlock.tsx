import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { dayStatusInfo } from "../components/dayStatusInfo";
import type { Activity, AppData } from "../game/data";
import { addDays, formatDay, fromDayKey, startOfWeek, toDayKey, weekDays } from "../game/dates";
import { getDayStatus } from "../game/days";
import { useToday } from "../hooks/useToday";
import { useData } from "../store/dataStore";
import { useUi } from "../store/uiStore";
import { defineBlock } from "./defineBlock";

function CalendarBlock() {
  const data = useData();
  const today = useToday();
  const [monthsAway, setMonthsAway] = useState(0);

  const thisMonth = fromDayKey(today);
  const month = new Date(thisMonth.getFullYear(), thisMonth.getMonth() + monthsAway, 1);
  const monthKey = toDayKey(month).slice(0, 7); // "2026-03"
  const activitiesByDay = groupActivitiesByDay(data);

  return (
    <div className="calendar">
      <div className="row row-between">
        <button className="icon-button" aria-label="Previous month" onClick={() => setMonthsAway(monthsAway - 1)}>
          <ChevronLeft aria-hidden />
        </button>
        <strong aria-live="polite">
          {month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </strong>
        <button className="icon-button" aria-label="Next month" onClick={() => setMonthsAway(monthsAway + 1)}>
          <ChevronRight aria-hidden />
        </button>
      </div>

      <div className="calendar-grid">
        {weekDays(startOfWeek(today)).map((day) => (
          <span key={day} className="calendar-weekday" aria-hidden>
            {fromDayKey(day).toLocaleDateString(undefined, { weekday: "short" })}
          </span>
        ))}
        {getMonthCells(month).map((day) =>
          day.startsWith(monthKey) ? (
            <DayCell key={day} day={day} today={today} data={data} activities={activitiesByDay.get(day) ?? []} />
          ) : (
            <span key={day} />
          ),
        )}
      </div>

      <ul className="legend">
        {Object.values(dayStatusInfo).map(({ label, icon: StatusIcon }) => (
          <li key={label}>
            <StatusIcon aria-hidden /> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

type DayCellProps = { day: string; today: string; data: AppData; activities: Activity[] };

function DayCell({ day, today, data, activities }: DayCellProps) {
  const status = getDayStatus(data.days[day], day, today);
  const info = status === "none" ? undefined : dayStatusInfo[status];
  const StatusIcon = info?.icon;
  const label = [
    formatDay(day),
    info?.label,
    ...activities.map((a) => a.name),
    data.days[day]?.note && "has a note",
  ].filter(Boolean);

  return (
    <button
      className="day"
      data-status={status}
      aria-current={day === today ? "date" : undefined}
      aria-label={label.join(", ")}
      onClick={() => useUi.setState({ openDay: day })}
    >
      <span>{fromDayKey(day).getDate()}</span>
      <span className="day-status">{StatusIcon && <StatusIcon aria-hidden />}</span>
      <span className="dots">
        {activities.slice(0, 4).map((activity) => (
          <i key={activity.id} className="dot" style={{ "--color": activity.color } as React.CSSProperties} />
        ))}
      </span>
    </button>
  );
}

// Whole weeks, Monday to Sunday, that cover the month.
function getMonthCells(month: Date): string[] {
  const lastDay = toDayKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const cells: string[] = [];
  for (let day = startOfWeek(toDayKey(month)); day <= lastDay; day = addDays(day, 1)) cells.push(day);
  return cells;
}

function groupActivitiesByDay(data: AppData): Map<string, Activity[]> {
  const byDay = new Map<string, Activity[]>();
  for (const entry of data.entries) {
    const activity = data.activities.find((a) => a.id === entry.activityId);
    const day = toDayKey(entry.at);
    const found = byDay.get(day) ?? [];
    if (activity && !found.includes(activity)) byDay.set(day, [...found, activity]);
  }
  return byDay;
}

export default defineBlock({
  name: "Calendar",
  description: "Every day at a glance. Tap one for details",
  icon: CalendarDays,
  defaultSize: "medium",
  Component: CalendarBlock,
});
