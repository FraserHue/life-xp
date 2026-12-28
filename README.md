# Life XP

A productivity dashboard that feels like a game. Every feature is a block. You choose which ones you see, and they all feed the same XP and level.

Built with React, TypeScript and Vite.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and updates it as you save files |
| `npm test` | Runs the tests once |
| `npm run lint` | Looks for common mistakes |
| `npm run build` | Type-checks, then builds the version you would put online |

## How it fits together

There are two separate stores, each saved to `localStorage`:

- **Data** (`life-xp:data`): what you did. Entries, quests, focus sessions, to-dos, notes, treats.
- **Layout** (`life-xp:layout`): how it looks. Tabs, blocks, sizes, colours, theme, sound.

Layout code can't reach the data, so removing a block never deletes anything.

XP, level, coins, streaks and badges are never saved. `getStats(data, today)` in `src/game/stats.ts` calculates them from the data. That means changing a rule, or an activity's XP, also changes the past.

When something earns XP, blocks call `act(title, change, undo)` from `src/store/dataStore.ts`. It compares the stats before and after, then handles the flying XP, sound, level-up and message. Blocks don't need to know about any of that.

## Add a block

1. Create `src/blocks/WaterBlock.tsx`:

   ```tsx
   import { Droplet } from "lucide-react";
   import { defineBlock } from "./defineBlock";

   function WaterBlock() {
     return <p>Drink some water.</p>;
   }

   export default defineBlock({
     name: "Water",
     description: "A gentle reminder",
     icon: Droplet,
     defaultSize: "small",
     Component: WaterBlock,
   });
   ```

2. Add one line to `src/blocks/index.ts`:

   ```ts
   export { default as water } from "./WaterBlock";
   ```

It now shows up in the drawer. If the block needs to save something, add a field with a default to `dataSchema` in `src/game/data.ts`. If it should earn XP, add a loop to `getStats`.

## Where things are

```
src/
  blocks/      one file per block, listed in index.ts
  components/  shared pieces: grid, drawer, dialogs, pickers
  game/        the rules, in plain TypeScript with no screen code
    rules.ts     every number: XP values, ranks, coins
    data.ts      the shape of saved data
    stats.ts     data in, XP and level out
  layout/      tabs, blocks, starter layouts, themes
  store/       the two stores, saving, backup
  fx/          particles and sounds
  hooks/       shared React logic
  index.css    all styling; colour schemes are at the top
```

## Libraries

| Library | Why |
| --- | --- |
| `@dnd-kit/core`, `@dnd-kit/sortable` | Drag and drop that works with mouse, touch and keyboard |
| `zustand` | Shares data between blocks without passing it through every component |
| `zod` | Checks saved data and imported backups before they are used |
| `lucide-react` | Icons |
| `@fontsource-variable/rubik` | The font, served with the app |
| `vitest` | Tests |

## Good to know

Everything lives in the browser you used. Your phone and laptop have separate copies, and clearing site data deletes them. Export a backup from Settings now and then.
