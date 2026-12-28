import { useEffect, useRef } from "react";
import { useUi, type ToastMessage } from "../store/uiStore";

const VISIBLE_MS = 7000;

function dismiss() {
  useUi.setState({ toast: null });
}

export default function Toast({ toast }: { toast: ToastMessage }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A popover sits above open dialogs, which a high z-index can't do.
    ref.current?.showPopover?.();
    const timer = setTimeout(dismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="toast" popover="manual" ref={ref}>
      <div>
        <strong>{toast.title}</strong>
        {toast.detail && <span>{toast.detail}</span>}
      </div>
      {toast.undo && (
        <button
          onClick={() => {
            toast.undo?.();
            dismiss();
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}
