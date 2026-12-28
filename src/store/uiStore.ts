import { create } from "zustand";
import { newId } from "../game/data";
import type { Rank } from "../game/rules";

// Short-lived screen state. None of it is saved.
export type ToastMessage = { id: string; title: string; detail: string; undo?: () => void };

type UiState = {
  editing: boolean;
  drawerOpen: boolean;
  settingsOpen: boolean;
  openDay: string | null; // the day shown in the day dialog
  toast: ToastMessage | null;
  levelUp: number | null;
  rankUp: Rank | null;
  saveFailed: boolean;
};

export const useUi = create<UiState>(() => ({
  editing: false,
  drawerOpen: false,
  settingsOpen: false,
  openDay: null,
  toast: null,
  levelUp: null,
  rankUp: null,
  saveFailed: false,
}));

export function showToast(title: string, detail = "", undo?: () => void) {
  useUi.setState({ toast: { id: newId(), title, detail, undo } });
}
