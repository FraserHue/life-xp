import { useCallback, useState } from "react";
import Calendar from "./components/Calendar";
import History from "./components/History";
import LogPanel from "./components/LogPanel";
import PlayerCard from "./components/PlayerCard";
import RankUpDialog from "./components/RankUpDialog";
import Toast from "./components/Toast";
import Unlocks from "./components/Unlocks";
import { findActivity } from "./game/activities";
import { badges, isUnlocked } from "./game/badges";
import { createEntry, type Entry } from "./game/entries";
import { getRank, type Rank } from "./game/levels";
import { getStats } from "./game/stats";
import { useEntries } from "./hooks/useEntries";
import { useToday } from "./hooks/useToday";

// The last thing that happened, so it can be announced and undone.
type LastAction = {
  id: string; // new for every action, so each one gets a fresh toast
  type: "added" | "deleted";
  entry: Entry;
  title: string;
  detail: string;
};

export default function App() {
  const { entries, addEntry, removeEntry, saveFailed } = useEntries();
  const today = useToday();
  const [lastAction, setLastAction] = useState<LastAction | null>(null);
  const [newRank, setNewRank] = useState<Rank | null>(null);

  // Not state: calculated from entries on every render, so it can't get out of
  // step with them.
  const stats = getStats(entries, today);

  // useCallback keeps this the same function between renders. Otherwise the
  // toast's timer would restart every time App renders.
  const dismissToast = useCallback(() => setLastAction(null), []);

  function handleLog(activityId: number, daysAgo: number) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const entry = createEntry(activityId, date.getTime());

    // Compare before and after to find out what this entry unlocked.
    const after = getStats([...entries, entry], today);
    const newBadges = badges.filter((b) => !isUnlocked(b, stats) && isUnlocked(b, after));
    const news = newBadges.map((b) => `Badge unlocked: ${b.name}`);
    if (after.level > stats.level) news.unshift(`Level ${after.level}!`);

    addEntry(entry);
    setLastAction({
      id: crypto.randomUUID(),
      type: "added",
      entry,
      title: `${describe(entry)}${daysAgo === 1 ? " yesterday" : ""}: +${after.totalXp - stats.totalXp} XP`,
      detail: news.join(" · "),
    });

    const rank = getRank(after.level);
    if (rank !== getRank(stats.level)) setNewRank(rank);
  }

  function handleDelete(entry: Entry) {
    removeEntry(entry.id);
    setLastAction({
      id: crypto.randomUUID(),
      type: "deleted",
      entry,
      title: `${describe(entry)} deleted`,
      detail: "",
    });
  }

  function handleUndo(action: LastAction) {
    if (action.type === "added") removeEntry(action.entry.id);
    else addEntry(action.entry);
    setLastAction(null);
  }

  return (
    <div className="world" data-theme={getRank(stats.level).theme}>
      <main>
        {saveFailed && (
          <p className="warning" role="alert">
            Your browser wouldn't save that. Changes will be lost when you close this page.
          </p>
        )}

        <PlayerCard stats={stats} />
        <LogPanel onLog={handleLog} />

        <div className="columns">
          <div>
            <Calendar entries={entries} today={today} />
            <History entries={entries} today={today} onDelete={handleDelete} />
          </div>
          <Unlocks stats={stats} />
        </div>
      </main>

      {/* Always on the page, so screen readers notice when its content changes. */}
      <div className="toast-area" role="status">
        {lastAction && (
          <Toast
            key={lastAction.id}
            title={lastAction.title}
            detail={lastAction.detail}
            onUndo={() => handleUndo(lastAction)}
            onDismiss={dismissToast}
          />
        )}
      </div>

      {newRank && <RankUpDialog rank={newRank} onClose={() => setNewRank(null)} />}
    </div>
  );
}

function describe(entry: Entry): string {
  return findActivity(entry.activityId)?.name ?? "Entry";
}
