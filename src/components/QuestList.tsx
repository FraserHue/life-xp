import { Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { getDay, newId } from "../game/data";
import { changeDay, setQuestDone } from "../game/days";
import { MAX_QUESTS, QUEST_XP } from "../game/rules";
import { useToday } from "../hooks/useToday";
import { act, updateData, useData } from "../store/dataStore";

// The quests for one day. You can plan today and later, and tick off today and
// earlier, so XP can't be earned in the future or planned after the fact.
export default function QuestList({ day }: { day: string }) {
  const quests = useData((data) => data.days[day]?.quests) ?? [];
  const today = useToday();
  const [text, setText] = useState("");
  // A won day is finished. Another quest would undo the win and its bonus.
  const won = quests.length > 0 && quests.every((quest) => quest.done);
  const canPlan = day >= today && !won && quests.length < MAX_QUESTS;

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    const quest = { id: newId(), text: text.trim(), done: false };
    updateData((data) => changeDay(data, day, { quests: [...getDay(data, day).quests, quest] }));
    setText("");
  }

  function handleTick(id: string, name: string, done: boolean) {
    if (!done) updateData((data) => setQuestDone(data, day, id, false));
    else
      act(
        name,
        (data) => setQuestDone(data, day, id, true),
        (data) => setQuestDone(data, day, id, false),
      );
  }

  function handleRemove(id: string) {
    updateData((data) =>
      changeDay(data, day, { quests: getDay(data, day).quests.filter((q) => q.id !== id) }),
    );
  }

  return (
    <div className="stack">
      {quests.length > 0 && (
        <ul className="rows">
          {quests.map((quest) => (
            <li key={quest.id}>
              <label className="check-row grow" data-done={quest.done}>
                <input
                  type="checkbox"
                  checked={quest.done}
                  disabled={day > today}
                  onChange={(e) => handleTick(quest.id, quest.text, e.target.checked)}
                />
                <span>{quest.text}</span>
              </label>
              {!quest.done && <span className="muted">+{QUEST_XP}</span>}
              {day >= today && !quest.done && (
                <button className="icon-button" aria-label={`Remove ${quest.text}`} onClick={() => handleRemove(quest.id)}>
                  <X aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canPlan && (
        <form className="add-form" onSubmit={handleAdd}>
          <input
            aria-label="New quest"
            maxLength={80}
            placeholder={quests.length === 0 ? "One thing that matters" : `Quest ${quests.length + 1} of ${MAX_QUESTS}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="button button-accent" aria-label="Add quest">
            <Plus aria-hidden />
          </button>
        </form>
      )}
    </div>
  );
}
