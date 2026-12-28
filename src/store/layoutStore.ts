import { create } from "zustand";
import { createLayout, layoutSchema, type Layout } from "../layout/layout";
import { LAYOUT_KEY, load, save } from "./storage";
import { useUi } from "./uiStore";

export const useLayout = create<Layout>(() => load(LAYOUT_KEY, layoutSchema) ?? createLayout());

export function updateLayout(change: (layout: Layout) => Layout) {
  useLayout.setState(change(useLayout.getState()), true);
  if (!save(LAYOUT_KEY, useLayout.getState())) useUi.setState({ saveFailed: true });
}

window.addEventListener("storage", (event) => {
  if (event.key !== LAYOUT_KEY) return;
  const layout = load(LAYOUT_KEY, layoutSchema);
  // Follow the other tab's changes, but stay on the page tab open here.
  if (layout) {
    const { activeTabId } = useLayout.getState();
    const stillExists = layout.tabs.some((tab) => tab.id === activeTabId);
    useLayout.setState(stillExists ? { ...layout, activeTabId } : layout, true);
  }
});
