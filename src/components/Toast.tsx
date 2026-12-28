import { useEffect } from "react";

const VISIBLE_MS = 7000;

type Props = {
  title: string;
  detail: string;
  onUndo: () => void;
  onDismiss: () => void;
};

export default function Toast({ title, detail, onUndo, onDismiss }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="toast">
      <div>
        <strong>{title}</strong>
        {detail && <span>{detail}</span>}
      </div>
      <button onClick={onUndo}>Undo</button>
    </div>
  );
}
