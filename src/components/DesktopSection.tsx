import { useEffect, useState } from "react";
import { desktop, type DesktopSettingName, type DesktopSettings } from "../desktop";

// Settings that only exist in the Windows app. They are kept by the desktop
// side (electron/main.js), so this asks for them and listens for changes.
export default function DesktopSection() {
  const [settings, setSettings] = useState<DesktopSettings | null>(null);

  useEffect(() => {
    void desktop?.getSettings().then(setSettings);
    return desktop?.onSettingsChanged(setSettings);
  }, []);

  if (!settings) return null;

  function change(name: DesktopSettingName, value: boolean) {
    // Tick the box straight away. The desktop side then sends the real state.
    setSettings((current) => current && { ...current, [name]: value });
    void desktop?.changeSetting(name, value);
  }

  return (
    <section>
      <h3>Windows app</h3>
      <label className="check-row">
        <input
          type="checkbox"
          checked={settings.openAtLogin}
          disabled={!settings.canOpenAtLogin}
          onChange={(e) => change("openAtLogin", e.target.checked)}
        />
        <span>
          Open when Windows starts
          {!settings.canOpenAtLogin && <span className="muted"> (only in the built app)</span>}
        </span>
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          checked={settings.minimiseToTray}
          onChange={(e) => change("minimiseToTray", e.target.checked)}
        />
        Minimise to the system tray
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          checked={settings.floatingTimer}
          onChange={(e) => change("floatingTimer", e.target.checked)}
        />
        Show a small focus timer on top of other windows
      </label>
    </section>
  );
}
