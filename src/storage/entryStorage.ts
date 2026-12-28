import type { Entry } from "../game/entries";

// The only file that knows where entries are kept. When you build a backend,
// this file and useEntries.ts are the ones to change.
export const STORAGE_KEY = "life-xp:entries";

// TypeScript can't check data that comes from outside the program, so check it
// by hand. "entry is Entry" tells TypeScript what a true result means.
function isEntry(entry: unknown): entry is Entry {
  if (typeof entry !== "object" || entry === null) return false;
  const { id, activityId, at } = entry as Record<string, unknown>;
  return (
    typeof id === "string" &&
    typeof activityId === "number" &&
    typeof at === "number" &&
    !Number.isNaN(new Date(at).getTime())
  );
}

export function loadEntries(): Entry[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [];

    const entries = parseEntries(saved);
    if (entries !== null) return entries;

    // The data is damaged. Keep a copy, because the next save replaces it.
    localStorage.setItem(`${STORAGE_KEY}:damaged`, saved);
    console.error(`Could not read saved entries. Copy kept in ${STORAGE_KEY}:damaged`);
    return [];
  } catch {
    return []; // the browser is blocking storage
  }
}

function parseEntries(text: string): Entry[] | null {
  try {
    const data: unknown = JSON.parse(text);
    return Array.isArray(data) && data.every(isEntry) ? data : null;
  } catch {
    return null;
  }
}

// Returns false if the browser refused (storage full or blocked).
export function saveEntries(entries: Entry[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}
