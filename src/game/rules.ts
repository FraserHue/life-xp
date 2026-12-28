// Every number that decides how the game plays. XP is always calculated from
// what you did, so changing a number here also changes the past.
export const XP_PER_LEVEL = 100;

export const QUEST_XP = 20;
export const DAY_WON_XP = 30; // bonus for finishing every quest in a day
export const FOCUS_XP_PER_MINUTE = 1;
export const TODO_XP = 5;
export const BOSS_XP = 100;

export const XP_PER_COIN = 10;
export const MAX_QUESTS = 3;

export type Rank = { level: number; name: string; scheme: string };

// Lowest level first. "scheme" is a colour scheme from layout/themes.ts, used
// when the theme is set to follow your rank.
export const ranks: Rank[] = [
  { level: 1, name: "Rookie", scheme: "forest" },
  { level: 5, name: "Regular", scheme: "ocean" },
  { level: 10, name: "Grinder", scheme: "violet" },
  { level: 20, name: "Veteran", scheme: "plum" },
  { level: 35, name: "Elite", scheme: "midnight" },
  { level: 50, name: "Legend", scheme: "espresso" },
];

export function getLevel(totalXp: number): number {
  return Math.floor(totalXp / XP_PER_LEVEL) + 1;
}

export function getRank(level: number): Rank {
  return ranks.findLast((rank) => rank.level <= level) ?? ranks[0];
}

export function getNextRank(level: number): Rank | undefined {
  return ranks.find((rank) => rank.level > level);
}
