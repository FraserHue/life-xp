import {
  BookOpen,
  CalendarCheck,
  Coffee,
  Dumbbell,
  Flame,
  Footprints,
  Layers,
  Mountain,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { Stats } from "./stats";

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  goal: number;
  // A function stored in an object, like a C# Func<Stats, int>.
  progress: (stats: Stats) => number;
};

export const badges: Badge[] = [
  {
    id: "first-step",
    name: "First step",
    description: "Log anything",
    icon: Footprints,
    goal: 1,
    progress: (stats) => stats.totalEntries,
  },
  {
    id: "streak-3",
    name: "On a roll",
    description: "3 days in a row",
    icon: Flame,
    goal: 3,
    progress: (stats) => stats.bestStreak,
  },
  {
    id: "streak-7",
    name: "Full week",
    description: "7 days in a row",
    icon: CalendarCheck,
    goal: 7,
    progress: (stats) => stats.bestStreak,
  },
  {
    id: "streak-30",
    name: "Unshakeable",
    description: "30 days in a row",
    icon: Mountain,
    goal: 30,
    progress: (stats) => stats.bestStreak,
  },
  {
    id: "hat-trick",
    name: "Hat-trick",
    description: "3 different activities in a day",
    icon: Layers,
    goal: 3,
    progress: (stats) => stats.mostActivitiesInOneDay,
  },
  {
    id: "gym-10",
    name: "Iron regular",
    description: "10 gym sessions",
    icon: Dumbbell,
    goal: 10,
    progress: (stats) => stats.countByActivity.get(1) ?? 0,
  },
  {
    id: "study-10",
    name: "Bookworm",
    description: "10 study sessions",
    icon: BookOpen,
    goal: 10,
    progress: (stats) => stats.countByActivity.get(2) ?? 0,
  },
  {
    id: "cafe-10",
    name: "Head barista",
    description: "10 café shifts",
    icon: Coffee,
    goal: 10,
    progress: (stats) => stats.countByActivity.get(3) ?? 0,
  },
  {
    id: "entries-100",
    name: "Centurion",
    description: "Log 100 things",
    icon: Trophy,
    goal: 100,
    progress: (stats) => stats.totalEntries,
  },
];

export function isUnlocked(badge: Badge, stats: Stats): boolean {
  return badge.progress(stats) >= badge.goal;
}
