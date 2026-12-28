import { useState } from "react";

type Activity = { id: number; name: string; xp: number };
type Entry = { id: string; activityId: number; at: number };

const activities: Activity[] = [
  { id: 1, name: "Gym", xp: 50 },
  { id: 2, name: "Study session", xp: 30 },
  { id: 3, name: "Café shift", xp: 40 },
];

const XP_PER_LEVEL = 100;

function createEntry(activityId: number): Entry {
  return { id: crypto.randomUUID(), activityId, at: Date.now() };
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);

  const totalXp = entries.reduce((sum, entry) => {
    const activity = activities.find((a) => a.id === entry.activityId);
    return sum + (activity?.xp ?? 0);
  }, 0);

  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;

  function logActivity(activityId: number) {
    setEntries([...entries, createEntry(activityId)]);
  }

  return (
    <main>
      <h1>Level {level}</h1>
      <progress value={totalXp % XP_PER_LEVEL} max={XP_PER_LEVEL} />
      <p>{totalXp} XP total</p>
      {activities.map((a) => (
        <button key={a.id} onClick={() => logActivity(a.id)}>
          {a.name} +{a.xp}
        </button>
      ))}
    </main>
  );
}