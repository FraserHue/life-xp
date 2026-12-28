import { Check, LayoutDashboard, Settings, Volume2, VolumeX } from "lucide-react";
import { XP_PER_LEVEL } from "../game/rules";
import { useStats } from "../hooks/useStats";
import { updateLayout, useLayout } from "../store/layoutStore";
import { useUi } from "../store/uiStore";

export default function TopBar() {
  const { level, xpIntoLevel } = useStats();
  const sound = useLayout((layout) => layout.sound);
  const editing = useUi((ui) => ui.editing);

  return (
    <header className="topbar">
      <h1 className="topbar-level">
        <span className="visually-hidden">Life XP, </span>Level <span key={level}>{level}</span>
      </h1>
      {/* XP flies here, so this bar is on screen whichever blocks you use. */}
      <div className="topbar-xp">
        <progress id="xp-bar" className="bar" value={xpIntoLevel} max={XP_PER_LEVEL} aria-label="XP towards next level" />
        <span>
          {xpIntoLevel}/{XP_PER_LEVEL} XP
        </span>
      </div>
      <button
        className="topbar-button"
        aria-label={sound ? "Mute sounds" : "Turn sounds on"}
        onClick={() => updateLayout((l) => ({ ...l, sound: !l.sound }))}
      >
        {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
      </button>
      <button
        className="topbar-button"
        aria-label="Settings"
        onClick={() => useUi.setState({ settingsOpen: true })}
      >
        <Settings aria-hidden />
      </button>
      <button
        className="topbar-button topbar-edit"
        aria-pressed={editing}
        onClick={() => useUi.setState({ editing: !editing, drawerOpen: !editing })}
      >
        {editing ? <Check aria-hidden /> : <LayoutDashboard aria-hidden />}
        {editing ? "Done" : "Edit"}
      </button>
    </header>
  );
}
