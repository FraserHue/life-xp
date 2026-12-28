import { ChartColumn } from "lucide-react";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import { addDays, fromDayKey, startOfWeek } from "../game/dates";
import { getRecap } from "../game/recap";
import { useStats } from "../hooks/useStats";
import { useToday } from "../hooks/useToday";
import { useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

function RecapBlock() {
  const data = useData();
  const stats = useStats();
  const today = useToday();
  const [lastWeek, setLastWeek] = useState(false);

  const week = addDays(startOfWeek(today), lastWeek ? -7 : 0);
  const recap = getRecap(data, stats, week, today);
  const previous = getRecap(data, stats, addDays(week, -7), today);

  // Only mention what happened, instead of showing rows of zeros.
  const highlights = [
    recap.activities > 0 && plural(recap.activities, "activity", "activities"),
    recap.focusMinutes > 0 && plural(recap.focusMinutes, "minute focused", "minutes focused"),
    recap.daysWon > 0 && plural(recap.daysWon, "day won", "days won"),
    recap.bossBeaten && "Boss beaten",
    recap.topActivity && `Most logged: ${recap.topActivity}`,
  ].filter(Boolean);

  return (
    <>
      <div className="segmented" role="group" aria-label="Week">
        <button aria-pressed={!lastWeek} onClick={() => setLastWeek(false)}>
          This week
        </button>
        <button aria-pressed={lastWeek} onClick={() => setLastWeek(true)}>
          Last week
        </button>
      </div>

      {recap.xp === 0 ? (
        <EmptyState icon="calendar" title={lastWeek ? "A quiet week" : "A fresh week"}>
          <p>{lastWeek ? "Nothing was logged last week." : "Earn some XP and your week builds up here."}</p>
        </EmptyState>
      ) : (
        <>
          <div>
            <strong className="big">{recap.xp.toLocaleString()} XP</strong>
            {previous.xp > 0 && <p className="muted">{compare(recap.xp, previous.xp, lastWeek)}</p>}
          </div>
          <WeekChart days={recap.days} />
          {highlights.length > 0 && (
            <ul className="facts">
              {highlights.map((text) => (
                <li key={String(text)}>{text}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

function plural(count: number, one: string, many: string): string {
  return `${count.toLocaleString()} ${count === 1 ? one : many}`;
}

function compare(xp: number, previousXp: number, lastWeek: boolean): string {
  const difference = Math.abs(xp - previousXp);
  const other = lastWeek ? "the week before" : "all of last week";
  if (difference === 0) return `Level with ${other}`;
  return `${difference} XP ${xp > previousXp ? "more than" : "behind"} ${other}`;
}

// Each bar carries its own number, so the chart needs no axis or tooltip.
function WeekChart({ days }: { days: { day: string; xp: number }[] }) {
  const most = Math.max(...days.map((d) => d.xp));
  return (
    <ol className="week-chart" aria-label="XP per day">
      {days.map(({ day, xp }) => (
        <li key={day}>
          <span className="week-value">{xp > 0 && xp}</span>
          <span className="week-bar" style={{ height: `${(xp / most) * 100}px` }} />
          <span className="muted">{fromDayKey(day).toLocaleDateString(undefined, { weekday: "short" })}</span>
        </li>
      ))}
    </ol>
  );
}

export default defineBlock({
  name: "Weekly recap",
  description: "How your week is adding up",
  icon: ChartColumn,
  defaultSize: "medium",
  Component: RecapBlock,
});
