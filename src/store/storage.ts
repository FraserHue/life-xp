import type { z } from "zod";

export const DATA_KEY = "life-xp:data";
export const LAYOUT_KEY = "life-xp:layout";
export const OLD_ENTRIES_KEY = "life-xp:entries";

// Returns null when there is nothing saved, or it can't be used.
export function load<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return null;
    const result = schema.safeParse(parseJson(saved));
    if (result.success) return result.data;

    // Keep a copy of damaged data, because the next save replaces it.
    localStorage.setItem(`${key}:damaged`, saved);
    console.error(`Could not read ${key}. A copy was kept in ${key}:damaged`);
    return null;
  } catch {
    return null; // the browser is blocking storage
  }
}

// Returns false if the browser refused (storage full or blocked).
export function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
