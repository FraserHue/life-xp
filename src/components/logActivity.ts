import { newId, type Activity, type AppData, type Entry } from "../game/data";
import { nowOnDay } from "../game/dates";
import { act } from "../store/dataStore";

function removeEntry(id: string) {
  return (data: AppData) => ({
    ...data,
    entries: data.entries.filter((entry) => entry.id !== id),
  });
}

function insertEntry(entry: Entry) {
  return (data: AppData) => ({ ...data, entries: [...data.entries, entry] });
}

export function logActivity(activity: Activity, day: string) {
  const entry: Entry = { id: newId(), activityId: activity.id, at: nowOnDay(day) };
  act(activity.name, insertEntry(entry), removeEntry(entry.id));
}

export function deleteEntry(entry: Entry, name: string) {
  act(`${name} deleted`, removeEntry(entry.id), insertEntry(entry));
}
