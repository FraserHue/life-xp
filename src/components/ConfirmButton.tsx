import { useState, type ReactNode } from "react";

type Props = { children: ReactNode; question: string; className?: string; onConfirm: () => void };

// Asks "are you sure?" in place: the first press asks, the second does it.
export default function ConfirmButton({ children, question, className = "button", onConfirm }: Props) {
  const [asking, setAsking] = useState(false);
  return (
    <button
      type="button"
      className={className}
      data-asking={asking}
      onBlur={() => setAsking(false)}
      onClick={() => {
        if (asking) onConfirm();
        setAsking(!asking);
      }}
    >
      {asking ? question : children}
    </button>
  );
}
