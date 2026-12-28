import { z } from "zod";
import { newId } from "../game/data";
import { RANK_SCHEME } from "./themes";

// How the app looks: tabs, blocks and theme. It is stored separately from what
// you've done, so nothing in this file can touch your data.

const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const sizeSchema = z.enum(["small", "medium", "large"]);

const placedBlockSchema = z.object({
  id: z.string(),
  type: z.string(), // the export name in blocks/index.ts
  size: sizeSchema,
  title: z.string().optional(), // only when renamed
  color: color.optional(), // only when recoloured
});

const tabSchema = z.object({
  id: z.string(),
  name: z.string(),
  blocks: z.array(placedBlockSchema),
});

export const layoutSchema = z.object({
  tabs: z.array(tabSchema).min(1),
  activeTabId: z.string(),
  starter: z.string(),
  scheme: z.string().default(RANK_SCHEME),
  mode: z.enum(["system", "light", "dark"]).default("system"),
  accent: color.nullable().default(null), // null = the scheme's own accent
  sound: z.boolean().default(true),
});

export type Layout = z.infer<typeof layoutSchema>;
export type Tab = Layout["tabs"][number];
export type PlacedBlock = Tab["blocks"][number];
export type BlockSize = PlacedBlock["size"];

// Only names from blocks/index.ts are allowed, so a typo here won't compile.
type BlockType = keyof typeof import("../blocks/index");
type StarterBlock = [type: BlockType, size: BlockSize];
type Starter = {
  id: string;
  name: string;
  description: string;
  tabs: { name: string; blocks: StarterBlock[] }[];
};

export const starters: Starter[] = [
  {
    id: "simple",
    name: "Simple",
    description: "One tab with the essentials",
    tabs: [
      {
        name: "Today",
        blocks: [["activities", "medium"], ["level", "small"], ["winTheDay", "small"], ["calendar", "medium"]],
      },
    ],
  },
  {
    id: "student",
    name: "Student",
    description: "Focus, to-dos and notes up front",
    tabs: [
      {
        name: "Study",
        blocks: [["winTheDay", "small"], ["focusTimer", "small"], ["todo", "small"], ["activities", "medium"], ["level", "small"]],
      },
      { name: "Progress", blocks: [["calendar", "medium"], ["boss", "small"], ["recap", "medium"], ["badges", "small"]] },
      { name: "Notes", blocks: [["notes", "large"]] },
    ],
  },
  {
    id: "everything",
    name: "Everything",
    description: "Every block, spread over four tabs",
    tabs: [
      {
        name: "Today",
        blocks: [["activities", "medium"], ["level", "small"], ["winTheDay", "small"], ["focusTimer", "small"], ["boss", "small"]],
      },
      {
        name: "Progress",
        blocks: [["calendar", "medium"], ["badges", "small"], ["recap", "medium"], ["ranks", "small"], ["history", "large"]],
      },
      { name: "Plan", blocks: [["todo", "small"], ["notes", "medium"]] },
      { name: "Rewards", blocks: [["shop", "medium"]] },
    ],
  },
];

function buildTabs(starterId: string): Tab[] {
  const starter = starters.find((s) => s.id === starterId) ?? starters[2];
  return starter.tabs.map((tab) => ({
    id: newId(),
    name: tab.name,
    blocks: tab.blocks.map(([type, size]) => ({ id: newId(), type, size })),
  }));
}

export function createLayout(starterId = "everything"): Layout {
  const tabs = buildTabs(starterId);
  return layoutSchema.parse({ tabs, activeTabId: tabs[0].id, starter: starterId });
}

// Replaces the tabs but keeps theme and sound.
export function applyStarter(layout: Layout, starterId: string): Layout {
  const tabs = buildTabs(starterId);
  return { ...layout, tabs, activeTabId: tabs[0].id, starter: starterId };
}

export function getActiveTab(layout: Layout): Tab {
  return layout.tabs.find((tab) => tab.id === layout.activeTabId) ?? layout.tabs[0];
}

// The functions below all change the tab you are looking at.

function changeTab(layout: Layout, change: (tab: Tab) => Tab): Layout {
  const active = getActiveTab(layout);
  return { ...layout, tabs: layout.tabs.map((tab) => (tab === active ? change(tab) : tab)) };
}

export function addBlock(layout: Layout, type: string, size: BlockSize, index?: number): Layout {
  return changeTab(layout, (tab) => {
    if (tab.blocks.some((block) => block.type === type)) return tab;
    return { ...tab, blocks: tab.blocks.toSpliced(index ?? tab.blocks.length, 0, { id: newId(), type, size }) };
  });
}

export function removeBlock(layout: Layout, id: string): Layout {
  return changeTab(layout, (tab) => ({ ...tab, blocks: tab.blocks.filter((b) => b.id !== id) }));
}

export function moveBlock(layout: Layout, id: string, overId: string): Layout {
  return changeTab(layout, (tab) => {
    const from = tab.blocks.findIndex((b) => b.id === id);
    const to = tab.blocks.findIndex((b) => b.id === overId);
    if (from < 0 || to < 0) return tab;
    return { ...tab, blocks: tab.blocks.toSpliced(from, 1).toSpliced(to, 0, tab.blocks[from]) };
  });
}

export function changeBlock(layout: Layout, id: string, change: Partial<PlacedBlock>): Layout {
  return changeTab(layout, (tab) => ({
    ...tab,
    blocks: tab.blocks.map((b) => (b.id === id ? { ...b, ...change } : b)),
  }));
}

export function renameTab(layout: Layout, name: string): Layout {
  return changeTab(layout, (tab) => ({ ...tab, name }));
}

export function addTab(layout: Layout): Layout {
  const tab: Tab = { id: newId(), name: "New tab", blocks: [] };
  return { ...layout, tabs: [...layout.tabs, tab], activeTabId: tab.id };
}

export function deleteTab(layout: Layout, id: string): Layout {
  if (layout.tabs.length === 1) return layout;
  const index = layout.tabs.findIndex((tab) => tab.id === id);
  const tabs = layout.tabs.filter((tab) => tab.id !== id);
  return { ...layout, tabs, activeTabId: tabs[Math.max(0, index - 1)].id };
}
