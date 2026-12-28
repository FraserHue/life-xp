import { Plus } from "lucide-react";
import { getDay } from "../game/data";
import { describeDay, toDayKey } from "../game/dates";
import { changeDay, getDayStatus } from "../game/days";
import { useStats } from "../hooks/useStats";
import { useToday } from "../hooks/useToday";
import { updateData, useData } from "../store/dataStore";
import { useUi } from "../store/uiStore";
import { dayStatusInfo } from "./dayStatusInfo";
import Dialog from "./Dialog";
import { logActivity } from "./logActivity";
import QuestList from "./QuestList";
import SessionList from "./SessionList";

export default function DayDialog({ day }: { day: string }) {
  const data = useData();
  const today = useToday();
  const { xpByDay } = useStats();
  const { quests, note, rest } = getDay(data, day);
  const status = getDayStatus(data.days[day], day, today);
  const sessions = [...data.entries, ...data.focusSessions].filter((s) => toDayKey(s.at) === day);
  const xp = xpByDay.get(day) ?? 0;
  const summary = [status !== "none" && dayStatusInfo[status].label, xp > 0 && `${xp} XP earned`].filter(Boolean);

  return (
    <Dialog title={describeDay(day, today)} onClose={() => useUi.setState({ openDay: null })}>
      {summary.length > 0 && <p className="muted">{summary.join(" · ")}</p>}

      {(quests.length > 0 || day >= today) && (
        <section className="stack">
          <h3>Quests</h3>
          <QuestList day={day} />
        </section>
      )}

      <label className="check-row">
        <input
          type="checkbox"
          checked={rest}
          onChange={(e) => updateData((d) => changeDay(d, day, { rest: e.target.checked }))}
        />
        Rest day (keeps your streak alive)
      </label>

      {day <= today && (
        <section className="stack">
          <h3>Sessions</h3>
          {sessions.length > 0 && <SessionList sessions={sessions} />}
          <div className="row">
            {data.activities
              .filter((activity) => !activity.archived)
              .map((activity) => (
                <button key={activity.id} className="chip" onClick={() => logActivity(activity, day)}>
                  <Plus aria-hidden /> {activity.name}
                </button>
              ))}
          </div>
        </section>
      )}

      <label className="field">
        Note
        <textarea
          rows={3}
          maxLength={2000}
          placeholder="How did it go?"
          value={note}
          onChange={(e) => updateData((d) => changeDay(d, day, { note: e.target.value }))}
        />
      </label>
    </Dialog>
  );
}
