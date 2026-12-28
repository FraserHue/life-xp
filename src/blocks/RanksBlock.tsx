import { ChevronsUp, Lock } from "lucide-react";
import { ranks } from "../game/rules";
import { useStats } from "../hooks/useStats";
import { defineBlock } from "./defineBlock";

function RanksBlock() {
  const { level } = useStats();
  return (
    <ol className="ranks">
      {ranks.map((rank) => {
        const unlocked = level >= rank.level;
        return (
          <li key={rank.name} data-scheme={rank.scheme} data-unlocked={unlocked}>
            <strong>{rank.name}</strong>
            <span>
              {!unlocked && <Lock aria-label="Locked until" />} Level {rank.level}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default defineBlock({
  name: "Ranks",
  description: "Titles you earn as you level up",
  icon: ChevronsUp,
  defaultSize: "small",
  Component: RanksBlock,
});
