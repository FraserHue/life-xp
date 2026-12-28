// The only thing the app saves. XP, level, streaks and badges are all
// calculated from a list of these.
export type Entry = {
  id: string;
  activityId: number;
  at: number; // when it happened, in milliseconds (same format as Date.now())
};

export function createEntry(activityId: number, at: number): Entry {
  return { id: crypto.randomUUID(), activityId, at };
}
