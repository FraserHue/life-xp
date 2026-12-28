import { getRank } from "../game/rules";

// The colours for each id are in index.css, under [data-scheme="..."].
export const schemes = [
  { id: "forest", name: "Forest" },
  { id: "ocean", name: "Ocean" },
  { id: "violet", name: "Violet" },
  { id: "plum", name: "Plum" },
  { id: "midnight", name: "Midnight" },
  { id: "espresso", name: "Espresso" },
  { id: "paper", name: "Paper" },
];

export const RANK_SCHEME = "rank"; // follow the colour of your current rank

export function resolveScheme(scheme: string, level: number): string {
  return schemes.some((s) => s.id === scheme) ? scheme : getRank(level).scheme;
}

export const swatches = [
  "#c23b2c", "#b0460e", "#9a5700", "#4d7c0f", "#1f7a4d", "#0f766e", "#1c6fa8", "#2a5fc4",
  "#6741b8", "#a02c86", "#b32656", "#4a5568",
];

// Black or white, whichever is easier to read on the colour (WCAG contrast).
export function readableInk(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.058 ? "#ffffff" : "#14171f";
}
