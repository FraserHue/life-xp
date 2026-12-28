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

export function downloadBackup() {
  const url = URL.createObjectURL(new Blob([createBackup()], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `life-xp-${toDayKey(Date.now())}.json`;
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
