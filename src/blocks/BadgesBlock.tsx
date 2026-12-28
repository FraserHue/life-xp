import { Medal } from "lucide-react";
import { useState } from "react";
import Dialog from "../components/Dialog";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import { badges, getNextBadges, isUnlocked, type Badge } from "../game/badges";
import type { Stats } from "../game/stats";
import { useStats } from "../hooks/useStats";
import { defineBlock } from "./defineBlock";

function BadgesBlock() {
  const stats = useStats();
  const [showAll, setShowAll] = useState(false);
  const next = getNextBadges(stats, 3);
  const unlocked = badges.filter((badge) => isUnlocked(badge, stats));

  return (
    <>
      {next.length > 0 ? (
        <>
          <h3>Up next</h3>
          <BadgeList badges={next} stats={stats} />
        </>
      ) : (
        <EmptyState icon="crown" title="You have every badge" />
      )}
      <button className="button" onClick={() => setShowAll(true)}>
        See all {badges.length}
        {unlocked.length > 0 && ` (${unlocked.length} unlocked)`}
      </button>
      {showAll && (
        <Dialog title="Badges" onClose={() => setShowAll(false)}>
          <BadgeList badges={[...unlocked, ...badges.filter((b) => !unlocked.includes(b))]} stats={stats} />
        </Dialog>
      )}
    </>
  );
}

function BadgeList({ badges, stats }: { badges: Badge[]; stats: Stats }) {
  return (
    <ul className="rows">
      {badges.map((badge) => {
        const unlocked = isUnlocked(badge, stats);
        const progress = badge.progress(stats);
        return (
          <li key={badge.id}>
            <span className="tile badge-tile" data-unlocked={unlocked}>
              <Icon name={badge.icon} />
            </span>
            <span className="grow stack-tight">
              <strong>{badge.name}</strong>
              <span className="muted">{badge.description}</span>
              {!unlocked && progress > 0 && (
                <progress className="bar bar-thin" value={progress} max={badge.goal} aria-label="Progress" />
              )}
            </span>
            {unlocked ? (
              <span className="muted">Unlocked</span>
            ) : (
              progress > 0 && (
                <span className="muted">
                  {progress}/{badge.goal}
                </span>
              )
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default defineBlock({
  name: "Badges",
  description: "The next three badges within reach",
  icon: Medal,
  defaultSize: "small",
  Component: BadgesBlock,
});
