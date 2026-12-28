import { Moon, Target } from "lucide-react";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import QuestList from "../components/QuestList";
import { getDay } from "../game/data";
import { addDays } from "../game/dates";
import { changeDay, getDayStatus } from "../game/days";
import { DAY_WON_XP } from "../game/rules";
import { useToday } from "../hooks/useToday";
import { updateData, useData } from "../store/dataStore";
import { defineBlock } from "./defineBlock";

function WinTheDayBlock() {
  const today = useToday();
  const data = useData();
  const [tomorrow, setTomorrow] = useState(false);
  const day = tomorrow ? addDays(today, 1) : today;
  const { quests, rest } = getDay(data, day);
  const status = getDayStatus(data.days[day], day, today);

  const setRest = (value: boolean) => updateData((d) => changeDay(d, day, { rest: value }));

  return (
    <>
      <div className="segmented" role="group" aria-label="Day to plan">
        <button aria-pressed={!tomorrow} onClick={() => setTomorrow(false)}>
          Today
        </button>
        <button aria-pressed={tomorrow} onClick={() => setTomorrow(true)}>
          Tomorrow
        </button>
      </div>

      {rest && status !== "won" ? (
        <EmptyState icon="bed" title="Rest day">
          <p>Your streak is safe. Recharge.</p>
          <button className="button" onClick={() => setRest(false)}>
            Plan quests instead
          </button>
        </EmptyState>
      ) : (
        <>
          {quests.length === 0 && (
            <EmptyState icon="star" title={tomorrow ? "What would make tomorrow a win?" : "What would make today a win?"}>
              <p>Pick up to 3 quests. Finish them all for a {DAY_WON_XP} XP bonus.</p>
            </EmptyState>
          )}
          {status === "won" && (
            <EmptyState icon="trophy" title="Day won!">
              <p>+{DAY_WON_XP} XP bonus. Anything else today is extra.</p>
            </EmptyState>
          )}
          <QuestList key={day} day={day} />
          {quests.length === 0 && (
            <button className="button" onClick={() => setRest(true)}>
              <Moon aria-hidden /> Make it a rest day
            </button>
          )}
        </>
      )}
    </>
  );
}

export default defineBlock({
  name: "Win the Day",
  description: "Plan up to 3 quests and tick them off",
  icon: Target,
  defaultSize: "small",
  Component: WinTheDayBlock,
});
