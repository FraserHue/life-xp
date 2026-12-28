import type { Rank } from "../game/rules";
import { RANK_SCHEME } from "../layout/themes";
import { useLayout } from "../store/layoutStore";
import { useUi } from "../store/uiStore";
import Dialog from "./Dialog";

export default function RankUpDialog({ rank }: { rank: Rank }) {
  const followsRank = useLayout((layout) => layout.scheme === RANK_SCHEME);
  return (
    <Dialog title={`New rank: ${rank.name}`} onClose={() => useUi.setState({ rankUp: null })}>
      <div className="rank-up">
        <span className="level-tile">{rank.level}</span>
        <p>
          You reached level {rank.level}.
          {followsRank && " Your dashboard has new colours to match."}
        </p>
      </div>
    </Dialog>
  );
}
