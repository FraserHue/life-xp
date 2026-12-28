import { useEffect, useState } from "react";
import type { Entry } from "../game/entries";
import { loadEntries, saveEntries, STORAGE_KEY } from "../storage/entryStorage";

// A custom hook: a function that bundles up state and the ways to change it.
export function useEntries() {
  // Passing the function itself (no brackets) means it only runs once.
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [saveFailed, setSaveFailed] = useState(false);

  // If the app is open in two tabs, pick up changes made in the other one.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setEntries(loadEntries());
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function update(next: Entry[]) {
    setEntries(next);
    setSaveFailed(!saveEntries(next));
  }

  // Always build a new array. React only re-renders when it gets a new one,
  // so entries.push(entry) would appear to do nothing.
  function addEntry(entry: Entry) {
    update([...entries, entry]);
  }

  function removeEntry(id: string) {
    update(entries.filter((entry) => entry.id !== id));
  }

  return { entries, addEntry, removeEntry, saveFailed };
}
