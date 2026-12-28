import { Coins, Flame, Star } from "lucide-react";
import { getNextRank, getRank, XP_PER_LEVEL } from "../game/rules";
import { useStats } from "../hooks/useStats";
import { defineBlock } from "./defineBlock";

function LevelBlock() {
  const stats = useStats();
  const nextRank = getNextRank(stats.level);

  return (
    <div className="level">
      <div className="level-main">
        <span className="level-tile" key={stats.level}>
          {stats.level}
        </span>
        <div className="stack-tight">
          <strong className="big">{getRank(stats.level).name}</strong>
          <progress className="bar" value={stats.xpIntoLevel} max={XP_PER_LEVEL} aria-label="XP towards next level" />
          <span className="muted">
            {XP_PER_LEVEL - stats.xpIntoLevel} XP to level {stats.level + 1}
            {nextRank && ` · ${nextRank.name} at ${nextRank.level}`}
          </span>
        </div>
      </div>
      <ul className="facts">
        <li>
          <Flame aria-hidden />
          {stats.currentStreak > 0 ? (
            <span>
              <strong>{stats.currentStreak} day streak</strong>
              {stats.bestStreak > stats.currentStreak && ` (best ${stats.bestStreak})`}
            </span>
          ) : (
            "Log something to light a streak"
          )}
        </li>
        {stats.totalXp > 0 && (
          <>
            <li>
              <Star aria-hidden />
              <strong>{stats.totalXp.toLocaleString()} XP</strong> all time
            </li>
            <li>
              <Coins aria-hidden />
              <strong>{stats.coins.toLocaleString()}</strong> coins
            </li>
          </>
        )}
      </ul>
    </div>
  );
}

export default defineBlock({
  name: "Level",
  description: "Your level, streak and coins",
  icon: Star,
  defaultSize: "small",
  Component: LevelBlock,
});
