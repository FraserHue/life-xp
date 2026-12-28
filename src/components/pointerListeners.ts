import type { DraggableSyntheticListeners } from "@dnd-kit/core";
import type { MouseEventHandler, TouchEventHandler } from "react";

// Only the mouse and touch parts of a drag. Elements that contain buttons use
// this, so pressing Enter on a button doesn't start a keyboard drag.
export function pointerListeners(listeners: DraggableSyntheticListeners) {
  return {
    onMouseDown: listeners?.onMouseDown as MouseEventHandler | undefined,
    onTouchStart: listeners?.onTouchStart as TouchEventHandler | undefined,
  };
}
