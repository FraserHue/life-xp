// What electron/preload.cjs offers the page. On the website there is no
// window.desktop, so "desktop" is undefined and the desktop settings are hidden.
export type DesktopSettings = {
  canOpenAtLogin: boolean; // false while testing with "npm run desktop"
  openAtLogin: boolean;
  minimiseToTray: boolean;
  floatingTimer: boolean;
};

export type DesktopSettingName = "openAtLogin" | "minimiseToTray" | "floatingTimer";

type Desktop = {
  getSettings: () => Promise<DesktopSettings>;
  changeSetting: (name: DesktopSettingName, value: boolean) => Promise<void>;
  onSettingsChanged: (callback: (settings: DesktopSettings) => void) => () => void;
};

declare global {
  interface Window {
    desktop?: Desktop;
  }
}

export const desktop = window.desktop;

// The floating timer loads the same app with "?window=timer" on the address.
export const isTimerWindow =
  desktop !== undefined && new URLSearchParams(location.search).get("window") === "timer";
