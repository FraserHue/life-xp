import { create } from "zustand";
import { burst, flyXp } from "../fx/particles";
import { playSound } from "../fx/sounds";
import { badges, isUnlocked } from "../game/badges";
import { dataSchema, emptyData, parseOldEntries, type AppData } from "../game/data";
import { toDayKey } from "../game/dates";
import { getRank } from "../game/rules";
import { getStats, type Stats } from "../game/stats";
import { DATA_KEY, load, OLD_ENTRIES_KEY, parseJson, save } from "./storage";
import { showToast, useUi } from "./uiStore";

function loadData(): AppData {
  return load(DATA_KEY, dataSchema) ?? loadOldEntries() ?? emptyData;
}

// Brings over entries from the first version. The old copy is left alone.
function loadOldEntries(): AppData | null {
  try {
    return parseOldEntries(parseJson(localStorage.getItem(OLD_ENTRIES_KEY) ?? ""));
  } catch {
    return null;
  }
}

// Components read data with useData((data) => data.todos) and re-render only
// when that part changes.
export const useData = create<AppData>(loadData);

type Change = (data: AppData) => AppData;

// For changes that aren't an achievement, such as typing a note.
export function updateData(change: Change) {
  useData.setState(change(useData.getState()), true);
  useUi.setState({ saveFailed: !save(DATA_KEY, useData.getState()) });
}

// For things worth a reaction. It compares the stats before and after, so
// blocks get XP, sounds, badges and level-ups without knowing about them.
export function act(title: string, change: Change, undo?: Change) {
  const today = toDayKey(Date.now());
  const before = getStats(useData.getState(), today);
  updateData(change);
  const after = getStats(useData.getState(), today);
  const gained = after.totalXp - before.totalXp;

  showToast(
    gained > 0 ? `${title}: +${gained} XP` : title,
    describeNews(before, after),
    undo && (() => updateData(undo)),
  );

  if (gained <= 0) return;
  flyXp(gained);
  if (after.level === before.level) {
    playSound("xp");
    return;
  }
  playSound("level");
  burst();
  const rank = getRank(after.level);
  if (rank !== getRank(before.level)) useUi.setState({ rankUp: rank });
  else useUi.setState({ levelUp: after.level });
}

function describeNews(before: Stats, after: Stats): string {
  const news: string[] = [];
  if (after.level > before.level) news.push(`Level ${after.level}!`);
  if (after.daysWon > before.daysWon) news.push("Day won!");
  if (after.bossesBeaten > before.bossesBeaten) news.push("Boss beaten!");
  for (const badge of badges) {
    if (!isUnlocked(badge, before) && isUnlocked(badge, after)) news.push(`Badge: ${badge.name}`);
  }
  return news.join(" · ");
}

// If the app is open in two tabs, pick up changes made in the other one.
window.addEventListener("storage", (event) => {
  if (event.key === DATA_KEY || event.key === null) useData.setState(loadData(), true);
});
