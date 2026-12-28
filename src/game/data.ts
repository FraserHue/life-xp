import { z } from "zod";

// Stops Zod generating code while running, which the desktop app's security
// rules block. Checking works the same without it.
z.config({ jitless: true });

// The shape of everything you've done. Zod checks data while the app runs
// (saved data, imported backups), and the TypeScript types come from the same
// definition, so the two can't disagree.

const timestamp = z.number().min(0).max(8_640_000_000_000_000);
const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const positiveInt = z.number().int().min(1).max(100_000);

const entrySchema = z.object({ id: z.string(), activityId: z.number(), at: timestamp });

const activitySchema = z.object({
  id: z.number(),
  name: z.string(),
  xp: z.number().int().min(0).max(1000),
  color,
  icon: z.string(), // a name from components/icons.ts
  // Deleted activities that were used are hidden instead, so history and XP survive.
  archived: z.boolean().default(false),
});

const daySchema = z.object({
  quests: z.array(z.object({ id: z.string(), text: z.string(), done: z.boolean() })).default([]),
  note: z.string().default(""),
  rest: z.boolean().default(false),
});

const timerSchema = z.object({
  id: z.string(),
  minutes: positiveInt,
  elapsedMs: z.number().min(0), // time counted before the last pause
  runningSince: timestamp.nullable(), // null while paused
});

const bossSchema = z.object({
  target: positiveInt,
  goal: z.union([z.literal("any"), z.literal("focus"), z.number()]), // number = activity id
});

export const defaultActivities: z.infer<typeof activitySchema>[] = [
  { id: 1, name: "Gym", xp: 50, color: "#c23b2c", icon: "dumbbell", archived: false },
  { id: 2, name: "Study session", xp: 30, color: "#2a5fc4", icon: "book", archived: false },
  { id: 3, name: "Café shift", xp: 40, color: "#9a5700", icon: "coffee", archived: false },
];

// The defaults let older saves load after a new field is added.
export const dataSchema = z.object({
  entries: z.array(entrySchema).default([]),
  activities: z.array(activitySchema).default(defaultActivities),
  days: z.record(dayKey, daySchema).default({}),
  focusSessions: z
    .array(z.object({ id: z.string(), at: timestamp, minutes: positiveInt }))
    .default([]),
  timer: timerSchema.nullable().default(null),
  // Keyed by week. A goal carries on into later weeks until you change it.
  bosses: z.record(dayKey, bossSchema).default({}),
  rewards: z
    .array(z.object({ id: z.string(), name: z.string(), cost: positiveInt }))
    .default([]),
  // Name and cost are copied, so editing a reward doesn't change what you paid.
  purchases: z
    .array(z.object({ id: z.string(), name: z.string(), cost: positiveInt, at: timestamp }))
    .default([]),
  todos: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
        doneAt: timestamp.nullable(),
        cleared: z.boolean().default(false), // hidden, but keeps its XP
      }),
    )
    .default([]),
  notes: z.array(z.object({ id: z.string(), text: z.string() })).default([]),
});

export type AppData = z.infer<typeof dataSchema>;
export type Entry = AppData["entries"][number];
export type Activity = AppData["activities"][number];
export type Day = AppData["days"][string];
export type FocusSession = AppData["focusSessions"][number];
export type Timer = NonNullable<AppData["timer"]>;
export type Boss = AppData["bosses"][string];
export type BossGoal = Boss["goal"];
export type Reward = AppData["rewards"][number];

export const emptyDay: Day = { quests: [], note: "", rest: false };
export const emptyData: AppData = dataSchema.parse({});

// The first version of Life XP saved a bare list of entries.
export function parseOldEntries(value: unknown): AppData | null {
  const result = z.array(entrySchema).safeParse(value);
  return result.success ? { ...emptyData, entries: result.data } : null;
}

export function findActivity(data: AppData, id: number): Activity | undefined {
  return data.activities.find((activity) => activity.id === id);
}

export function getDay(data: AppData, day: string): Day {
  return data.days[day] ?? emptyDay;
}

// randomUUID only exists on https and localhost. The fallback keeps the app
// working when you open it on your phone over your home network.
export function newId(): string {
  return (
    crypto.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  );
}
