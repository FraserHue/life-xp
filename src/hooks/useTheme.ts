import { useLayoutEffect, useSyncExternalStore } from "react";
import { readableInk, resolveScheme } from "../layout/themes";
import { useLayout } from "../store/layoutStore";
import { useStats } from "./useStats";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function subscribe(onChange: () => void) {
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}

// Puts the chosen theme on <html>, where index.css picks it up.
export function useTheme() {
  const { scheme, mode, accent } = useLayout();
  const { level } = useStats();
  const systemIsDark = useSyncExternalStore(subscribe, () => darkQuery.matches);
  const isDark = mode === "system" ? systemIsDark : mode === "dark";

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.scheme = resolveScheme(scheme, level);
    root.dataset.mode = isDark ? "dark" : "light";
    if (accent) {
      root.style.setProperty("--accent", accent);
      root.style.setProperty("--accent-ink", readableInk(accent));
    } else {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--accent-ink");
    }
    // Colours the phone's status bar or the app window's title bar to match.
    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", getComputedStyle(root).backgroundColor);
  }, [scheme, level, isDark, accent]);
}
