import { X } from "lucide-react";
import focusTimer from "./blocks/FocusTimerBlock";
import { useTheme } from "./hooks/useTheme";

// The desktop app's small floating window. It shares saved data with the main
// window, and each picks up the other's changes. Only the main window finishes
// a timer that runs out, so XP is counted once.
export default function TimerWindow() {
  useTheme();
  return (
    <div className="timer-window">
      {/* The window has no title bar, so this strip is what you drag it by. */}
      <header>
        <h1>Focus timer</h1>
        <button className="icon-button" aria-label="Close floating timer" onClick={() => window.close()}>
          <X aria-hidden />
        </button>
      </header>
      <main>
        <focusTimer.Component size="small" />
      </main>
    </div>
  );
}
