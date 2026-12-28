import type { CSSProperties } from "react";
import { readableInk } from "../layout/themes";

// Passes a colour to CSS as variables, with a text colour that is readable on it.
export function colorVars(hex: string): CSSProperties {
  return { "--color": hex, "--color-ink": readableInk(hex) } as CSSProperties;
}

export function accentVars(hex: string): CSSProperties {
  return { "--accent": hex, "--accent-ink": readableInk(hex) } as CSSProperties;
}
