import { useEffect, useRef } from "react";
import { useUi } from "../store/uiStore";

// A quick celebration that doesn't block anything. New ranks get a dialog instead.
export default function LevelUp({ level }: { level: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.showPopover?.();
    const timer = setTimeout(() => useUi.setState({ levelUp: null }), 1900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="level-up" popover="manual" ref={ref} aria-hidden>
      <span>Level up</span>
      <strong>{level}</strong>
    </div>
  );
}
