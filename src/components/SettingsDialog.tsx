import { Download, Upload } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { desktop } from "../desktop";
import type { Layout } from "../layout/layout";
import { RANK_SCHEME, schemes } from "../layout/themes";
import { exportBackup, readBackup, type Backup } from "../store/backup";
import { updateData, useData } from "../store/dataStore";
import { updateLayout, useLayout } from "../store/layoutStore";
import { showToast, useUi } from "../store/uiStore";
import ColorPicker from "./ColorPicker";
import DesktopSection from "./DesktopSection";
import Dialog from "./Dialog";

const modes: { id: Layout["mode"]; name: string }[] = [
  { id: "system", name: "Match device" },
  { id: "light", name: "Light" },
  { id: "dark", name: "Dark" },
];

export default function SettingsDialog() {
  const { scheme, mode, accent, sound } = useLayout();

  return (
    <Dialog title="Settings" onClose={() => useUi.setState({ settingsOpen: false })}>
      <section className="stack">
        <h3>Colour scheme</h3>
        <div className="schemes">
          <button
            aria-pressed={scheme === RANK_SCHEME}
            onClick={() => updateLayout((l) => ({ ...l, scheme: RANK_SCHEME }))}
          >
            Follow my rank
          </button>
          {schemes.map(({ id, name }) => (
            <button
              key={id}
              data-scheme={id}
              aria-pressed={scheme === id}
              onClick={() => updateLayout((l) => ({ ...l, scheme: id }))}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <section className="stack">
        <h3>Light or dark</h3>
        <div className="segmented" role="group" aria-label="Light or dark">
          {modes.map(({ id, name }) => (
            <button key={id} aria-pressed={mode === id} onClick={() => updateLayout((l) => ({ ...l, mode: id }))}>
              {name}
            </button>
          ))}
        </div>
      </section>

      <section className="stack">
        <h3>Accent colour</h3>
        <ColorPicker
          value={accent}
          resetLabel="From scheme"
          onChange={(color) => updateLayout((l) => ({ ...l, accent: color }))}
        />
      </section>

      <label className="check-row">
        <input
          type="checkbox"
          checked={sound}
          onChange={(e) => updateLayout((l) => ({ ...l, sound: e.target.checked }))}
        />
        Play sounds
      </label>

      {desktop && <DesktopSection />}
      <BackupSection />
    </Dialog>
  );
}

function BackupSection() {
  const [backup, setBackup] = useState<Backup | null>(null);
  const [error, setError] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const result = readBackup(await file.text());
    setBackup(result);
    setError(result ? "" : "That file isn't a Life XP backup, or it's damaged. Nothing was changed.");
    input.value = ""; // so choosing the same file again still counts
  }

  function restore({ data, layout }: Backup) {
    const oldData = useData.getState();
    const oldLayout = useLayout.getState();
    updateData(() => data);
    if (layout) updateLayout(() => layout);
    setBackup(null);
    showToast("Backup restored", "", () => {
      updateData(() => oldData);
      updateLayout(() => oldLayout);
    });
    useUi.setState({ settingsOpen: false });
  }

  return (
    <section className="stack">
      <h3>Backup</h3>
      <p className="muted">Everything lives {desktop ? "on this computer" : "in this browser"}. Export a file to keep it safe or move it to another device.</p>
      <div className="row">
        <button className="button" onClick={() => void exportBackup()}>
          <Download aria-hidden /> Export
        </button>
        <label className="button file-button">
          <Upload aria-hidden /> Import
          <input type="file" accept=".json,application/json" onChange={handleFile} />
        </label>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      {backup && (
        <div className="notice" role="alert">
          <p>
            This backup has {backup.data.entries.length} logged activities and{" "}
            {backup.data.focusSessions.length} focus sessions. It will replace everything here.
          </p>
          <div className="row">
            <button className="button button-accent" onClick={() => restore(backup)}>
              Replace everything
            </button>
            <button className="button" onClick={() => setBackup(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
