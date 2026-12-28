import { describe, expect, it } from "vitest";
import { badges, getNextBadges, isUnlocked } from "./badges";
import { getBoss } from "./boss";
import { dataSchema, emptyData, parseOldEntries, type AppData } from "./data";
import { addDays, fromDayKey, startOfWeek, toDayKey } from "./dates";
import { changeDay, getDayStatus } from "./days";
import { getRecap } from "./recap";
import { BOSS_XP, DAY_WON_XP, getNextRank, getRank, QUEST_XP, TODO_XP } from "./rules";
import { getStats } from "./stats";
import { getBestStreak, getCurrentStreak } from "./streaks";
import { completeTimer, formatClock, getElapsedMs, isFinished, pauseTimer } from "./timer";

const today = "2026-03-11"; // a Wednesday
const [GYM, STUDY, CAFE] = [1, 2, 3];

let nextId = 0;
function entryOn(day: string, activityId = GYM) {
  return { id: `e${nextId++}`, activityId, at: fromDayKey(day).getTime() + 3_600_000 };
}

function withData(changes: Partial<AppData>): AppData {
  return { ...emptyData, ...changes };
}

const quest = (id: string, done: boolean) => ({ id, text: id, done });

describe("dates", () => {
  it("keeps late evening and early morning on the local day", () => {
    expect(toDayKey(new Date(2026, 2, 9, 23, 59))).toBe("2026-03-09");
    expect(toDayKey(new Date(2026, 2, 9, 0, 1))).toBe("2026-03-09");
  });

  it("visits every day of a year once, including clock changes", () => {
    const days = new Set<string>();
    for (let day = "2026-01-01"; day < "2027-01-01"; day = addDays(day, 1)) days.add(day);
    expect(days.size).toBe(365);
  });

  it("starts weeks on Monday", () => {
    expect(startOfWeek("2026-03-09")).toBe("2026-03-09");
    expect(startOfWeek("2026-03-15")).toBe("2026-03-09");
  });
});

describe("xp and levels", () => {
  it("levels up at exactly 100 XP", () => {
    const stats = getStats(withData({ entries: [entryOn(today), entryOn(today)] }), today);
    expect(stats).toMatchObject({ totalXp: 100, level: 2, xpIntoLevel: 0, coins: 10 });
  });

  it("keeps XP when an activity is deleted (hidden)", () => {
    const activities = emptyData.activities.map((a) => ({ ...a, archived: true }));
    expect(getStats(withData({ entries: [entryOn(today)], activities }), today).totalXp).toBe(50);
  });

  it("gives XP for to-dos, even after clearing them", () => {
    const todos = [{ id: "t", text: "t", doneAt: Date.now(), cleared: true }];
    expect(getStats(withData({ todos }), today).totalXp).toBe(TODO_XP);
  });

  it("takes purchases off coins, not XP", () => {
    const purchases = [{ id: "p", name: "Coffee", cost: 4, at: Date.now() }];
    const stats = getStats(withData({ entries: [entryOn(today)], purchases }), today);
    expect(stats).toMatchObject({ totalXp: 50, coins: 1 });
  });

  it("changes rank at the right level", () => {
    expect(getRank(4).name).toBe("Rookie");
    expect(getRank(5).name).toBe("Regular");
    expect(getNextRank(50)).toBeUndefined();
  });
});

describe("streaks", () => {
  const none = new Set<string>();

  it("survives until the end of a day with nothing logged yet", () => {
    expect(getCurrentStreak(new Set(["2026-03-09", "2026-03-10"]), none, today)).toBe(2);
  });

  it("resets after a missed day, but remembers the best", () => {
    const days = new Set(["2026-03-08", "2026-03-06", "2026-03-07"]);
    expect(getCurrentStreak(days, none, today)).toBe(0);
    expect(getBestStreak(days, none)).toBe(3);
  });

  it("is kept alive by rest days, without counting them", () => {
    const days = new Set(["2026-03-08", "2026-03-10"]);
    const rest = new Set(["2026-03-09"]);
    expect(getCurrentStreak(days, rest, today)).toBe(2);
    expect(getBestStreak(days, rest)).toBe(2);
  });
});

describe("win the day", () => {
  it("marks days won, partly, missed, planned and rest", () => {
    const day = (quests: ReturnType<typeof quest>[], rest = false) => ({ quests, rest, note: "" });
    const past = "2026-03-10";
    expect(getDayStatus(day([quest("a", true)]), past, today)).toBe("won");
    expect(getDayStatus(day([quest("a", true), quest("b", false)]), past, today)).toBe("partly");
    expect(getDayStatus(day([quest("a", false)]), past, today)).toBe("missed");
    expect(getDayStatus(day([quest("a", false)]), today, today)).toBe("planned");
    expect(getDayStatus(day([], true), past, today)).toBe("rest");
    expect(getDayStatus(day([]), past, today)).toBe("none"); // only a note
  });

  it("pays for each quest, plus a bonus for the whole day", () => {
    const partly = changeDay(emptyData, today, { quests: [quest("a", true), quest("b", false)] });
    expect(getStats(partly, today).totalXp).toBe(QUEST_XP);
    const won = changeDay(emptyData, today, { quests: [quest("a", true), quest("b", true)] });
    expect(getStats(won, today).totalXp).toBe(2 * QUEST_XP + DAY_WON_XP);
  });
});

describe("focus timer", () => {
  const start = fromDayKey(today).getTime();
  const timer = { id: "f", minutes: 25, elapsedMs: 0, runningSince: start };
  const minute = 60_000;

  it("goes by the clock, however rarely it is checked", () => {
    expect(getElapsedMs(timer, start + 10 * minute)).toBe(10 * minute);
    expect(isFinished(timer, start + 24 * minute)).toBe(false);
    expect(isFinished(timer, start + 25 * minute)).toBe(true);
  });

  it("does not count paused time", () => {
    const paused = pauseTimer(timer, start + 5 * minute);
    expect(getElapsedMs(paused, start + 60 * minute)).toBe(5 * minute);
    const resumed = { ...paused, runningSince: start + 60 * minute };
    expect(getElapsedMs(resumed, start + 62 * minute)).toBe(7 * minute);
  });

  it("records when it really ended if the page was closed", () => {
    const done = completeTimer(withData({ timer }), start + 600 * minute);
    expect(done.timer).toBeNull();
    expect(done.focusSessions).toEqual([{ id: "f", minutes: 25, at: start + 25 * minute }]);
  });

  it("pays whole minutes when stopped early, and nothing under a minute", () => {
    const stopped = completeTimer(withData({ timer }), start + 3.9 * minute);
    expect(getStats(stopped, today).totalXp).toBe(3);
    expect(completeTimer(withData({ timer }), start + 0.5 * minute).focusSessions).toEqual([]);
  });

  it("shows time left", () => {
    expect(formatClock(25 * minute)).toBe("25:00");
    expect(formatClock(61_000)).toBe("1:01");
  });
});

describe("weekly boss", () => {
  const monday = "2026-03-09";

  it("falls when the target is reached, once", () => {
    const bosses = { [monday]: { target: 2, goal: GYM } };
    const one = withData({ bosses, entries: [entryOn(monday), entryOn(monday, STUDY)] });
    expect(getStats(one, today).bossesBeaten).toBe(0);
    const three = withData({ bosses, entries: [entryOn(monday), entryOn(today), entryOn(today)] });
    expect(getStats(three, today)).toMatchObject({ bossesBeaten: 1, totalXp: 150 + BOSS_XP });
  });

  it("carries the goal into later weeks, but never backwards", () => {
    const data = withData({ bosses: { [monday]: { target: 1, goal: "any" } } });
    expect(getBoss(data, addDays(monday, 14))?.target).toBe(1);
    expect(getBoss(data, addDays(monday, -7))).toBeUndefined();
  });
});

describe("badges", () => {
  it("unlocks hat-trick for three different activities in one day", () => {
    const hatTrick = badges.find((b) => b.id === "hat-trick")!;
    const done = (ids: number[]) =>
      isUnlocked(hatTrick, getStats(withData({ entries: ids.map((id) => entryOn(today, id)) }), today));
    expect(done([GYM, STUDY, CAFE])).toBe(true);
    expect(done([GYM, GYM, GYM])).toBe(false);
  });

  it("suggests the closest locked badges first", () => {
    const entries = Array.from({ length: 9 }, () => entryOn(today));
    const next = getNextBadges(getStats(withData({ entries }), today), 3);
    expect(next).toHaveLength(3);
    expect(next[0].id).toBe("gym-10");
  });
});

describe("recap", () => {
  it("only counts the chosen week", () => {
    const data = withData({ entries: [entryOn("2026-03-08"), entryOn("2026-03-09"), entryOn(today, STUDY)] });
    const recap = getRecap(data, getStats(data, today), "2026-03-09", today);
    expect(recap).toMatchObject({ xp: 80, activities: 2 });
  });
});

describe("saved data", () => {
  it("brings over entries from the first version", () => {
    const old = [{ id: "a", activityId: 1, at: 1773100800000 }];
    expect(parseOldEntries(old)?.entries).toEqual(old);
    expect(parseOldEntries({ nope: true })).toBeNull();
  });

  it("fills in fields that an older save doesn't have", () => {
    expect(dataSchema.parse({ entries: [] })).toEqual(emptyData);
  });
});
