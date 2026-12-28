export const XP_PER_LEVEL = 100;

export type Rank = {
  level: number; // the level where this rank unlocks
  name: string;
  theme: string; // matches a [data-theme="..."] block in index.css
};

// Lowest level first. The first rank must start at level 1.
export const ranks: Rank[] = [
  { level: 1, name: "Rookie", theme: "forest" },
  { level: 5, name: "Regular", theme: "ocean" },
  { level: 10, name: "Grinder", theme: "violet" },
  { level: 20, name: "Veteran", theme: "plum" },
  { level: 35, name: "Elite", theme: "midnight" },
  { level: 50, name: "Legend", theme: "gold" },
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
