import { useEffect, useRef } from "react";
import type { Rank } from "../game/levels";

export default function RankUpDialog({ rank, onClose }: { rank: Rank; onClose: () => void }) {
  // A ref is a handle to the real browser element, for things React has no
  // prop for. Here: opening the dialog as a modal.
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="rank-up" onClose={onClose} aria-labelledby="rank-up-title">
      <p>Level {rank.level} reached</p>
      <h2 id="rank-up-title">New rank: {rank.name}</h2>
      <p>You've unlocked a new colour for the app.</p>
      <button onClick={() => dialogRef.current?.close()}>Keep going</button>
    </dialog>
  );
}
