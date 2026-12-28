import { Flame } from "lucide-react";
import { getNextRank, getRank, XP_PER_LEVEL } from "../game/levels";
import type { Stats } from "../game/stats";

export default function PlayerCard({ stats }: { stats: Stats }) {
  const nextRank = getNextRank(stats.level);

  return (
    <header className="player">
      <h1 className="player-level">
        <span className="player-level-label">Level</span>
        {/* A changed key makes React rebuild the element, replaying its animation. */}
        <span className="player-level-number" key={stats.level}>
          {stats.level}
        </span>
      </h1>

      <div className="player-progress">
        <div className="player-row">
          <span className="player-rank">{getRank(stats.level).name}</span>
          <span>
            {stats.xpIntoLevel} / {XP_PER_LEVEL} XP
          </span>
        </div>
        <progress
          className="xp-bar"
          value={stats.xpIntoLevel}
          max={XP_PER_LEVEL}
          aria-label="XP towards next level"
        />
        <div className="player-row player-small">
          <span>{stats.totalXp.toLocaleString()} XP total</span>
          <span>
            {nextRank
              ? `${nextRank.name} at level ${nextRank.level}`
              : "Top rank reached"}
          </span>
        </div>
      </div>

      <div className="player-streak" data-active={stats.currentStreak > 0}>
        <Flame aria-hidden />
        <div>
          <strong>{stats.currentStreak} day streak</strong>
          <span className="player-small">Best: {stats.bestStreak}</span>
        </div>
      </div>
    </header>
  );
}
