import { Pencil, Zap } from "lucide-react";
import { useState } from "react";
import ActivityEditor from "../components/ActivityEditor";
import { colorVars } from "../components/colorVars";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { logActivity } from "../components/logActivity";
import { addDays } from "../game/dates";
import { useToday } from "../hooks/useToday";
import { useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

function ActivitiesBlock() {
  const activities = useData((data) => data.activities).filter((a) => !a.archived);
  const today = useToday();
  const [yesterday, setYesterday] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  return (
    <>
      {activities.length === 0 ? (
        <EmptyState icon="dumbbell" title="Nothing to log yet">
          <p>Add the things you want to do more of.</p>
        </EmptyState>
      ) : (
        <div className="log-buttons">
          {activities.map((activity) => (
            <button
              key={activity.id}
              className="log-button"
              style={colorVars(activity.color)}
              onClick={() => {
                logActivity(activity, yesterday ? addDays(today, -1) : today);
                setYesterday(false); // so the next tap doesn't land on yesterday by accident
              }}
            >
              <Icon name={activity.icon} />
              <span className="grow">{activity.name}</span>
              <span>+{activity.xp}</span>
            </button>
          ))}
        </div>
      )}
      <div className="row row-between">
        <div className="segmented" role="group" aria-label="Day to log for">
          <button aria-pressed={!yesterday} onClick={() => setYesterday(false)}>
            Today
          </button>
          <button aria-pressed={yesterday} onClick={() => setYesterday(true)}>
            Yesterday
          </button>
        </div>
        <button className="chip" onClick={() => setEditorOpen(true)}>
          <Pencil aria-hidden /> Edit activities
        </button>
      </div>
      {editorOpen && <ActivityEditor onClose={() => setEditorOpen(false)} />}
    </>
  );
}

export default defineBlock({
  name: "Activities",
  description: "Tap what you did to earn XP",
  icon: Zap,
  defaultSize: "medium",
  Component: ActivitiesBlock,
});
