import { Pause, Play, Square, Timer as TimerIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import ConfirmButton from "../components/ConfirmButton";
import { newId, type Timer } from "../game/data";
import { FOCUS_XP_PER_MINUTE } from "../game/rules";
import { formatClock, getElapsedMs, pauseTimer } from "../game/timer";
import { finishTimer } from "../hooks/useFocusTimer";
import { useNow } from "../hooks/useNow";
import { updateData, useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

const presets = [15, 25, 50];

function setTimer(timer: Timer | null) {
  updateData((data) => ({ ...data, timer }));
}

function FocusTimerBlock() {
  const timer = useData((data) => data.timer);
  return timer ? <RunningTimer key={timer.id} timer={timer} /> : <StartForm />;
}

function StartForm() {
  const [minutes, setMinutes] = useState("25");

  function handleStart(event: FormEvent) {
    event.preventDefault();
    setTimer({ id: newId(), minutes: Number(minutes), elapsedMs: 0, runningSince: Date.now() });
  }

  return (
    <form className="stack" onSubmit={handleStart}>
      <p className="muted">
        Pick a length and earn {FOCUS_XP_PER_MINUTE} XP for every minute you finish.
      </p>
      <div className="row">
        {presets.map((preset) => (
          <button
            type="button"
            key={preset}
            className="chip"
            aria-pressed={minutes === String(preset)}
            onClick={() => setMinutes(String(preset))}
          >
            {preset} min
          </button>
        ))}
        <label className="minutes">
          <input
            type="number"
            required
            min={1}
            max={240}
            step={1}
            aria-label="Minutes"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
          min
        </label>
      </div>
      <button className="button button-accent">
        <Play aria-hidden /> Start focusing
      </button>
    </form>
  );
}

function RunningTimer({ timer }: { timer: Timer }) {
  const running = timer.runningSince !== null;
  const now = useNow(500, running);
  const total = timer.minutes * 60_000;
  const elapsed = getElapsedMs(timer, now);
  const minutesDone = Math.floor(elapsed / 60_000);

  return (
    <div className="timer">
      <div className="timer-face" role="timer">
        <svg viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r="44" />
          {/* pathLength makes the full circle count as 1, whatever its size. */}
          <circle cx="50" cy="50" r="44" pathLength="1" strokeDasharray={`${1 - elapsed / total} 1`} />
        </svg>
        <strong>{formatClock(total - elapsed)}</strong>
        <span className="muted">{running ? `${timer.minutes} min focus` : "Paused"}</span>
      </div>
      <div className="row">
        <button
          className="button button-accent"
          onClick={() =>
            setTimer(running ? pauseTimer(timer, Date.now()) : { ...timer, runningSince: Date.now() })
          }
        >
          {running ? <Pause aria-hidden /> : <Play aria-hidden />}
          {running ? "Pause" : "Resume"}
        </button>
        <ConfirmButton
          question={minutesDone > 0 ? `Stop and keep ${minutesDone * FOCUS_XP_PER_MINUTE} XP?` : "Stop with no XP?"}
          onConfirm={finishTimer}
        >
          <Square aria-hidden /> Stop
        </ConfirmButton>
      </div>
    </div>
  );
}

export default defineBlock({
  name: "Focus timer",
  description: "Earn XP for every focused minute",
  icon: TimerIcon,
  defaultSize: "small",
  Component: FocusTimerBlock,
});
