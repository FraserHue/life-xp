import { useState, type CSSProperties } from "react";
import { activities } from "../game/activities";

type Props = {
  onLog: (activityId: number, daysAgo: number) => void;
};

export default function LogPanel({ onLog }: Props) {
  const [daysAgo, setDaysAgo] = useState(0);

  function handleLog(activityId: number) {
    onLog(activityId, daysAgo);
    setDaysAgo(0); // so the next tap doesn't land on yesterday by accident
  }

  return (
    <section aria-labelledby="log-title">
      <div className="log-header">
        <h2 id="log-title">What did you do?</h2>
        <div className="day-switch" role="group" aria-label="Day to log for">
          <button aria-pressed={daysAgo === 0} onClick={() => setDaysAgo(0)}>
            Today
          </button>
          <button aria-pressed={daysAgo === 1} onClick={() => setDaysAgo(1)}>
            Yesterday
          </button>
        </div>
      </div>

      <div className="log-buttons">
        {activities.map(({ id, name, xp, color, icon: Icon }) => (
          <button
            key={id}
            className="log-button"
            style={{ "--color": color } as CSSProperties}
            onClick={() => handleLog(id)}
          >
            <Icon aria-hidden />
            <span className="log-name">{name}</span>
            <span className="log-xp">+{xp} XP</span>
          </button>
        ))}
      </div>
    </section>
  );
}
