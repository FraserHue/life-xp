import { Trash2 } from "lucide-react";
import { findActivity, type Entry, type FocusSession } from "../game/data";
import { FOCUS_XP_PER_MINUTE } from "../game/rules";
import { act, useData } from "../store/dataStore";
import { colorVars } from "./colorVars";
import Icon from "./Icon";
import { deleteEntry } from "./logActivity";

export type Session = Entry | FocusSession;

function deleteFocus(session: FocusSession) {
  act(
    "Focus session deleted",
    (d) => ({ ...d, focusSessions: d.focusSessions.filter((s) => s.id !== session.id) }),
    (d) => ({ ...d, focusSessions: [...d.focusSessions, session] }),
  );
}

// Logged activities and focus sessions, newest first.
export default function SessionList({ sessions }: { sessions: Session[] }) {
  const data = useData();
  return (
    <ul className="rows">
      {[...sessions]
        .sort((a, b) => b.at - a.at)
        .map((session) => {
          const isFocus = "minutes" in session;
          const activity = isFocus ? undefined : findActivity(data, session.activityId);
          const name = isFocus ? `Focus, ${session.minutes} min` : (activity?.name ?? "Removed activity");
          const xp = isFocus ? session.minutes * FOCUS_XP_PER_MINUTE : (activity?.xp ?? 0);
          return (
            <li key={session.id}>
              <span className="tile" style={colorVars(activity?.color ?? "#4a5568")}>
                <Icon name={isFocus ? "timer" : (activity?.icon ?? "star")} />
              </span>
              <span className="grow">{name}</span>
              <span className="muted">+{xp} XP</span>
              <button
                className="icon-button"
                aria-label={`Delete ${name}`}
                onClick={() => (isFocus ? deleteFocus(session) : deleteEntry(session, name))}
              >
                <Trash2 aria-hidden />
              </button>
            </li>
          );
        })}
    </ul>
  );
}
