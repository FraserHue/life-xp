# Life XP

A habit tracker that feels like a game. Log gym, study and café shifts to earn XP, level up, keep a streak and unlock badges and ranks.

Built with React, TypeScript and Vite.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and updates it as you save files |
| `npm test` | Runs the game rule tests once |
| `npm run test:watch` | Re-runs tests as you save files |
| `npm run lint` | Looks for common mistakes |
| `npm run build` | Type-checks, then builds the version you would put online |

## The main idea

The app saves one thing: a list of entries.

```ts
{ id: "b3f1…", activityId: 1, at: 1773100800000 }
```

XP, level, streaks, badges and rank are never saved. `getStats(entries, today)` calculates them on every render, so they can't disagree with the list. Deleting an entry corrects everything by itself.

The catch: changing the rules rewrites history. If gym goes from 50 to 60 XP, every past gym session is worth 60.

What happens when you tap **Gym**:

1. `LogPanel` calls `onLog`, which is `handleLog` in `App.tsx`.
2. `handleLog` creates an entry and calls `addEntry` from `useEntries`.
3. `useEntries` saves the new list and gives it to React with `setEntries`.
4. React runs `App` again, `getStats` recalculates, and the screen updates.

## Where things are

```
src/
  App.tsx        connects everything
  index.css      all styling; rank colours are near the top
  game/          the rules: plain TypeScript, no React
    activities.ts   activities and their XP
    levels.ts       XP per level, ranks
    badges.ts       badges
    streaks.ts      streak counting
    dates.ts        working with days
    stats.ts        entries in, stats out
    game.test.ts    tests for the rules
  hooks/         reusable stateful logic
  storage/       saving to and loading from the browser
  components/    the pieces of the screen
```

A good reading order: `entries.ts`, `stats.ts`, `useEntries.ts`, `App.tsx`, then any component.

## If you know Unity

| Here | Roughly like |
| --- | --- |
| Component | A prefab with its script |
| Props | Public fields set in the Inspector |
| State (`useState`) | A private field, except changing it redraws the component |
| `useEffect` and its returned function | `OnEnable` and `OnDisable` |
| `localStorage` | `PlayerPrefs` |

The big difference: in Unity you change objects (`text.text = "5"`). In React you describe what the screen should look like for the current state, and React makes the changes.

## What to do next

Small, to learn your way around:

1. Change an XP value or a rank colour.
2. Add an activity in `activities.ts`, such as reading or sleep.
3. Add a badge in `badges.ts`, such as reaching level 10.

Medium, to learn React:

4. Add an optional note to entries. Old entries won't have one, so the type needs `note?: string`.
5. Let people edit an entry's activity and date.
6. Give a weekly goal, such as 3 gym sessions. Think about which part is an entry and which is a setting.

Large, to become full-stack:

7. Put it online with a free static host.
8. Build a small API (`GET`, `POST` and `DELETE /entries`) with a database. `entryStorage.ts` and `useEntries.ts` are the main files to change, and you will need loading and error states.
9. Add accounts, so each person only sees their own entries.

## Good to know

Entries live in the browser you used, so your phone and laptop have separate lists, and clearing site data deletes them. Step 8 fixes that.
