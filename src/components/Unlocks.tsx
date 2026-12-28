import { Lock } from "lucide-react";
import { badges, isUnlocked } from "../game/badges";
import { ranks } from "../game/levels";
import type { Stats } from "../game/stats";

export default function Unlocks({ stats }: { stats: Stats }) {
  const unlockedCount = badges.filter((badge) => isUnlocked(badge, stats)).length;

  return (
    <section className="panel" aria-labelledby="unlocks-title">
      <div className="panel-header">
        <h2 id="unlocks-title">Badges</h2>
        <span className="muted">
          {unlockedCount} of {badges.length}
        </span>
      </div>

      <ul className="badges">
        {badges.map((badge) => {
          const unlocked = isUnlocked(badge, stats);
          const Icon = badge.icon;
          return (
            <li key={badge.id} data-unlocked={unlocked}>
              <span className="badge-icon">
                <Icon aria-hidden />
              </span>
              <div>
                <strong>{badge.name}</strong>
                <span className="muted">{badge.description}</span>
              </div>
              <span className="badge-progress">
                {unlocked ? "Unlocked" : `${badge.progress(stats)}/${badge.goal}`}
              </span>
            </li>
          );
        })}
      </ul>

      <h2>Ranks</h2>
      <p className="muted">Each rank gives the app a new colour.</p>
      <ol className="ranks">
        {ranks.map((rank) => {
          const unlocked = stats.level >= rank.level;
          return (
            <li key={rank.name} data-theme={rank.theme} data-unlocked={unlocked}>
              <strong>{rank.name}</strong>
              <span>
                {!unlocked && <Lock aria-label="Locked, unlocks at" />} Level {rank.level}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
