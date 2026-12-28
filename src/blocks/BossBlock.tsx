import { Bot, Bug, Cat, Ghost, Skull, Snail, Swords } from "lucide-react";
import { useState, type FormEvent } from "react";
import EmptyState from "../components/EmptyState";
import { getBoss, getBossIndex, getBossName, getHits } from "../game/boss";
import { findActivity, type AppData, type Boss, type BossGoal } from "../game/data";
import { addDays, fromDayKey, startOfWeek } from "../game/dates";
import { BOSS_XP } from "../game/rules";
import { useToday } from "../hooks/useToday";
import { updateData, useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

// Same order as the names in game/boss.ts.
const faces = [Ghost, Snail, Bug, Bot, Skull, Cat];

function BossBlock() {
  const data = useData();
  const today = useToday();
  const week = startOfWeek(today);
  const [editing, setEditing] = useState(false);
  const boss = getBoss(data, week);

  if (!boss || editing) {
    return <BossForm data={data} week={week} boss={boss} onDone={() => setEditing(false)} />;
  }

  const hits = getHits(data, week, boss.goal).length;
  const health = Math.max(0, boss.target - hits);
  const beaten = health === 0;
  const daysLeft = 7 - ((fromDayKey(today).getDay() + 6) % 7);
  const Face = faces[getBossIndex(week)];

  return (
    <div className="boss" data-beaten={beaten}>
      <Face key={hits} className="boss-face" aria-hidden />
      <strong className="big">{getBossName(week)}</strong>
      <progress className="bar" value={health} max={boss.target} aria-label="Boss health" />
      {beaten ? (
        <p>
          <strong>Beaten!</strong> You earned {BOSS_XP} XP. A new boss arrives on Monday.
        </p>
      ) : (
        <p>
          <strong>{health} health left.</strong> {describeAttack(data, boss.goal)} hits for 1.{" "}
          {daysLeft === 1 ? "Last day!" : `${daysLeft} days to go.`}
        </p>
      )}
      <button className="button" onClick={() => setEditing(true)}>
        {beaten ? "Change next week's goal" : "Change goal"}
      </button>
    </div>
  );
}

function describeAttack(data: AppData, goal: BossGoal): string {
  if (goal === "any") return "Every session";
  if (goal === "focus") return "Every focus session";
  return `Every ${findActivity(data, goal)?.name ?? "session"}`;
}

type FormProps = { data: AppData; week: string; boss: Boss | undefined; onDone: () => void };

function BossForm({ data, week, boss, onDone }: FormProps) {
  const [goal, setGoal] = useState<BossGoal>(boss?.goal ?? "any");
  const [target, setTarget] = useState(String(boss?.target ?? 5));

  // A beaten boss is already paid for, so changes wait until next week.
  const beaten = boss !== undefined && getHits(data, week, boss.goal).length >= boss.target;
  const hits = beaten ? 0 : getHits(data, week, goal).length;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const key = beaten ? addDays(week, 7) : week;
    updateData((d) => ({ ...d, bosses: { ...d.bosses, [key]: { goal, target: Number(target) } } }));
    onDone();
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      {!boss && (
        <EmptyState icon="sword" title="Set a weekly goal, get a boss">
          <p>
            Every session takes 1 health. Beat it by Sunday for {BOSS_XP} XP.
          </p>
        </EmptyState>
      )}
      <label className="field">
        What hurts it?
        <select
          value={goal}
          onChange={(e) => {
            const value = e.target.value;
            setGoal(value === "any" || value === "focus" ? value : Number(value));
          }}
        >
          <option value="any">Any activity or focus session</option>
          <option value="focus">Focus sessions</option>
          {data.activities
            .filter((a) => !a.archived || a.id === goal)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      <label className="field">
        Sessions per week
        {/* The goal must be more than you've already done, or it would be beaten at once. */}
        <input
          type="number"
          required
          min={hits + 1}
          max={200}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        {hits > 0 && <span className="muted">You've already done {hits} this week. They count.</span>}
        {beaten && <span className="muted">Starts on Monday.</span>}
      </label>
      <div className="row">
        <button className="button button-accent">{boss ? "Save goal" : "Start the fight"}</button>
        {boss && (
          <button type="button" className="button" onClick={onDone}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default defineBlock({
  name: "Weekly boss",
  description: "A weekly goal with a health bar",
  icon: Swords,
  defaultSize: "small",
  Component: BossBlock,
});
