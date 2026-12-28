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
| `npm run build` | Type-checks, then builds the version that goes online |
| `npm run preview` | Runs that built version, including offline support |
| `npm run desktop` | Opens the Windows app for testing, with its own separate test data |
| `npm run desktop:build` | Makes the installer and portable `.exe` in `release/` |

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
| `vite-plugin-pwa` | Makes the app installable and work offline |
| `electron`, `electron-builder` | The Windows app and its `.exe` files |
| `vitest` | Tests |

## Install and offline

The built app is a PWA (progressive web app): it can be installed from the browser and opens without a connection. `vite.config.ts` holds its name, colours and icons, and the icon files are in `public/`.

A service worker keeps a copy of the app's files on the device. After you deploy a change, open copies keep running the old version until you press **Update now** in the message they show. Your data is not part of that copy, so updates don't touch it.

## Deploy

Vercel recognises Vite projects, so there is no config file. Import the GitHub repository at vercel.com and keep the suggested settings. After that, every push to `main` updates the live site.

## Windows app

The Windows app shows the same dashboard in its own window, using Electron. One set of code is built twice: `npm run build` makes the website in `dist/`, and the desktop scripts make a copy without the service worker in `dist-desktop/`.

```
electron/
  main.js        windows, tray, start with Windows
  preload.cjs    the only bridge between the page and the desktop
  protocol.js    serves the built files offline, from app://life-xp/
  state.js       remembers window positions and desktop settings
  installer.nsh  tidies up on uninstall
electron-builder.yml   how the .exe files are made
```

The page can't use Node or Electron directly. It only gets `window.desktop`, described in `src/desktop.ts`. On the website that doesn't exist, so the desktop settings are hidden.

Your data is in `%APPDATA%\Life XP`, outside the program's folder, so updating or uninstalling keeps it. The installed and portable versions share it.

To release an update, raise `version` in `package.json`, run `npm run desktop:build` and run the new installer over the old one. Never change `appId`, the `Life XP` folder name or `app://life-xp`, because Windows and your saved data depend on them.

## Good to know

Everything lives in the browser you used, separately for each web address. Your phone, your laptop, `localhost`, the live site and the Windows app all have their own copies, and clearing site data deletes them. On an iPhone, the installed app is separate from Safari too. Export a backup from Settings now and then.
