import { Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { Activity } from "../game/data";
import { swatches } from "../layout/themes";
import { showToast } from "../store/uiStore";
import { updateData, useData } from "../store/dataStore";
import ColorPicker from "./ColorPicker";
import { colorVars } from "./colorVars";
import Dialog from "./Dialog";
import Icon from "./Icon";
import IconPicker from "./IconPicker";

function saveActivity(activity: Activity) {
  updateData((data) => {
    const exists = data.activities.some((a) => a.id === activity.id);
    return {
      ...data,
      activities: exists
        ? data.activities.map((a) => (a.id === activity.id ? activity : a))
        : [...data.activities, activity],
    };
  });
}

// Every activity is only ever hidden, never removed: logged entries still need
// its name and XP.
function setArchived(activity: Activity, archived: boolean) {
  saveActivity({ ...activity, archived });
}

export default function ActivityEditor({ onClose }: { onClose: () => void }) {
  const activities = useData((data) => data.activities);
  const [draft, setDraft] = useState<Activity | null>(null);

  function startNew() {
    setDraft({
      id: Math.max(0, ...activities.map((a) => a.id)) + 1,
      name: "",
      xp: 30,
      color: swatches[activities.length % swatches.length],
      icon: "star",
      archived: false,
    });
  }

  if (draft) {
    return (
      <Dialog title={draft.name || "New activity"} onClose={onClose}>
        <ActivityForm
          draft={draft}
          onChange={setDraft}
          onCancel={() => setDraft(null)}
          onSave={() => {
            saveActivity({ ...draft, name: draft.name.trim() });
            setDraft(null);
          }}
        />
      </Dialog>
    );
  }

  const deleted = activities.filter((a) => a.archived);

  return (
    <Dialog title="Edit activities" onClose={onClose}>
      <ul className="rows">
        {activities
          .filter((a) => !a.archived)
          .map((activity) => (
            <li key={activity.id}>
              <span className="tile" style={colorVars(activity.color)}>
                <Icon name={activity.icon} />
              </span>
              <span className="grow">{activity.name}</span>
              <span className="muted">+{activity.xp} XP</span>
              <button className="icon-button" aria-label={`Edit ${activity.name}`} onClick={() => setDraft(activity)}>
                <Pencil aria-hidden />
              </button>
              <button
                className="icon-button"
                aria-label={`Delete ${activity.name}`}
                onClick={() => {
                  setArchived(activity, true);
                  showToast(`${activity.name} deleted`, "Past sessions keep their XP", () => setArchived(activity, false));
                }}
              >
                <Trash2 aria-hidden />
              </button>
            </li>
          ))}
      </ul>
      <button className="button button-accent" onClick={startNew}>
        <Plus aria-hidden /> Add activity
      </button>
      {deleted.length > 0 && (
        <section className="stack">
          <h3>Deleted</h3>
          <div className="row">
            {deleted.map((activity) => (
              <button key={activity.id} className="chip" onClick={() => setArchived(activity, false)}>
                <RotateCcw aria-hidden /> Bring back {activity.name}
              </button>
            ))}
          </div>
        </section>
      )}
    </Dialog>
  );
}

type FormProps = {
  draft: Activity;
  onChange: (draft: Activity) => void;
  onSave: () => void;
  onCancel: () => void;
};

function ActivityForm({ draft, onChange, onSave, onCancel }: FormProps) {
  const [xpText, setXpText] = useState(String(draft.xp));

  function handleSubmit(event: FormEvent) {
    event.preventDefault(); // stop the browser reloading the page
    onSave();
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <label className="field">
        Name
        <input
          required
          pattern=".*\S.*"
          maxLength={40}
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
        />
      </label>
      <label className="field">
        XP each time
        <input
          required
          type="number"
          min={1}
          max={1000}
          value={xpText}
          onChange={(e) => {
            setXpText(e.target.value);
            onChange({ ...draft, xp: Math.round(Number(e.target.value)) });
          }}
        />
        <span className="muted">Changing this also updates sessions you've already logged.</span>
      </label>
      <h3>Colour</h3>
      <ColorPicker value={draft.color} onChange={(color) => color && onChange({ ...draft, color })} />
      <h3>Icon</h3>
      <IconPicker value={draft.icon} onChange={(icon) => onChange({ ...draft, icon })} />
      <div className="row">
        <button className="button button-accent">Save activity</button>
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
