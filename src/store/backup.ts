import { z } from "zod";
import { dataSchema, parseOldEntries, type AppData } from "../game/data";
import { toDayKey } from "../game/dates";
import { layoutSchema, type Layout } from "../layout/layout";
import { useData } from "./dataStore";
import { useLayout } from "./layoutStore";
import { parseJson } from "./storage";

const backupSchema = z.object({
  app: z.literal("life-xp"),
  data: dataSchema,
  layout: layoutSchema.optional().catch(undefined), // a bad layout shouldn't block your data
});

export type Backup = { data: AppData; layout?: Layout };

export function createBackup(): string {
  const backup = {
    app: "life-xp",
    exportedAt: new Date().toISOString(),
    data: useData.getState(),
    layout: useLayout.getState(),
  };
  return JSON.stringify(backup, null, 2);
}

export async function exportBackup() {
  const name = `life-xp-${toDayKey(Date.now())}.json`;
  const file = new File([createBackup()], name, { type: "application/json" });

  // Installed iPhone apps handle downloads badly, but can share a file, and
  // "Save to Files" is in that menu. Where sharing isn't possible, download.
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
  if (isTouchDevice && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // closed the menu
    }
  }
  download(file);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// Also accepts a bare list of entries, which is what the first version saved.
export function readBackup(text: string): Backup | null {
  const json = parseJson(text);
  const result = backupSchema.safeParse(json);
  if (result.success) return result.data;
  const data = parseOldEntries(json);
  return data && { data };
}
