import type { IconName } from "../components/icons";
import type { Stats } from "./stats";

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  goal: number;
  progress: (stats: Stats) => number;
};

export const badges: Badge[] = [
  { id: "first-step", name: "First step", description: "Earn your first XP", icon: "footprints", goal: 1, progress: (s) => s.totalXp },
  { id: "streak-3", name: "On a roll", description: "3 day streak", icon: "flame", goal: 3, progress: (s) => s.bestStreak },
  { id: "streak-7", name: "Full week", description: "7 day streak", icon: "calendar", goal: 7, progress: (s) => s.bestStreak },
  { id: "streak-30", name: "Unshakeable", description: "30 day streak", icon: "mountain", goal: 30, progress: (s) => s.bestStreak },
  { id: "hat-trick", name: "Hat-trick", description: "3 different activities in a day", icon: "layers", goal: 3, progress: (s) => s.mostActivitiesInOneDay },
  { id: "gym-10", name: "Iron regular", description: "10 gym sessions", icon: "dumbbell", goal: 10, progress: (s) => s.countByActivity.get(1) ?? 0 },
  { id: "study-10", name: "Bookworm", description: "10 study sessions", icon: "book", goal: 10, progress: (s) => s.countByActivity.get(2) ?? 0 },
  { id: "cafe-10", name: "Head barista", description: "10 café shifts", icon: "coffee", goal: 10, progress: (s) => s.countByActivity.get(3) ?? 0 },
  { id: "won-1", name: "Day winner", description: "Win a day", icon: "star", goal: 1, progress: (s) => s.daysWon },
  { id: "won-10", name: "Winning habit", description: "Win 10 days", icon: "trophy", goal: 10, progress: (s) => s.daysWon },
  { id: "focus-300", name: "Deep diver", description: "Focus for 300 minutes", icon: "timer", goal: 300, progress: (s) => s.focusMinutes },
  { id: "boss-1", name: "Boss slayer", description: "Beat a weekly boss", icon: "sword", goal: 1, progress: (s) => s.bossesBeaten },
  { id: "boss-5", name: "Monster hunter", description: "Beat 5 weekly bosses", icon: "shield", goal: 5, progress: (s) => s.bossesBeaten },
  { id: "entries-100", name: "Centurion", description: "Finish 100 sessions", icon: "crown", goal: 100, progress: (s) => s.sessions },
];

export function isUnlocked(badge: Badge, stats: Stats): boolean {
  return badge.progress(stats) >= badge.goal;
}

// The locked badges you are closest to, by share of the goal.
export function getNextBadges(stats: Stats, count: number): Badge[] {
  return badges
    .filter((badge) => !isUnlocked(badge, stats))
    .sort((a, b) => b.progress(stats) / b.goal - a.progress(stats) / a.goal)
    .slice(0, count);
}
