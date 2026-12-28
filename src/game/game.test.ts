import { describe, expect, it } from "vitest";
import { badges, isUnlocked } from "./badges";
import { addDays, fromDayKey, toDayKey } from "./dates";
import { createEntry } from "./entries";
import { getRank, getNextRank } from "./levels";
import { getStats } from "./stats";
import { getBestStreak, getCurrentStreak } from "./streaks";

const GYM = 1;
const STUDY = 2;
const CAFE = 3;
const today = "2026-03-10";

function entryOn(dayKey: string, activityId = GYM) {
  return createEntry(activityId, fromDayKey(dayKey).getTime());
}

describe("dates", () => {
  it("keeps late evening and early morning on the local day", () => {
    expect(toDayKey(new Date(2026, 2, 9, 23, 59))).toBe("2026-03-09");
    expect(toDayKey(new Date(2026, 2, 9, 0, 1))).toBe("2026-03-09");
  });

  it("crosses months and years", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("visits every day of a year once, including clock changes", () => {
    const days = new Set<string>();
    let day = "2026-01-01";
    while (day < "2027-01-01") {
      days.add(day);
      day = addDays(day, 1);
    }
    expect(days.size).toBe(365);
  });
});

describe("xp and levels", () => {
  it("starts at level 1 with no XP", () => {
    const stats = getStats([], today);
    expect(stats.totalXp).toBe(0);
    expect(stats.level).toBe(1);
  });

  it("levels up at exactly 100 XP", () => {
    const stats = getStats([entryOn(today), entryOn(today)], today);
    expect(stats.totalXp).toBe(100);
    expect(stats.level).toBe(2);
    expect(stats.xpIntoLevel).toBe(0);
  });

  it("gives no XP for an activity that no longer exists", () => {
    expect(getStats([entryOn(today, 999)], today).totalXp).toBe(0);
  });

  it("changes rank at the right level", () => {
    expect(getRank(4).name).toBe("Rookie");
    expect(getRank(5).name).toBe("Regular");
    expect(getNextRank(50)).toBeUndefined();
  });
});

describe("streaks", () => {
  it("counts back from today", () => {
    const days = new Set(["2026-03-08", "2026-03-09", "2026-03-10"]);
    expect(getCurrentStreak(days, today)).toBe(3);
  });

  it("survives until the end of a day with nothing logged yet", () => {
    expect(getCurrentStreak(new Set(["2026-03-08", "2026-03-09"]), today)).toBe(2);
  });

  it("resets after a missed day, but remembers the best", () => {
    const days = new Set(["2026-03-06", "2026-03-07", "2026-03-08"]);
    expect(getCurrentStreak(days, today)).toBe(0);
    expect(getBestStreak(days)).toBe(3);
  });

  it("does not need the entries to be in order", () => {
    expect(getBestStreak(new Set(["2026-03-02", "2026-03-01", "2026-03-03"]))).toBe(3);
  });
});

describe("badges", () => {
  const hatTrick = badges.find((b) => b.id === "hat-trick")!;

  it("unlocks hat-trick for three different activities in one day", () => {
    const entries = [entryOn(today, GYM), entryOn(today, STUDY), entryOn(today, CAFE)];
    expect(isUnlocked(hatTrick, getStats(entries, today))).toBe(true);
  });

  it("does not count the same activity three times", () => {
    const entries = [entryOn(today), entryOn(today), entryOn(today)];
    expect(isUnlocked(hatTrick, getStats(entries, today))).toBe(false);
  });
});
