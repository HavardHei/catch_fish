# 🐟 Fish Clicker

A Cookie-Clicker-style fishing game with a **16-bit retro** look. You fish a
top-down water surface, landing Nordic fish from a quiet creek out to the North
Atlantic. Built with **SvelteKit (Svelte 5)**; fully client-side, with saves and
settings stored in the browser (`localStorage`). Deploys as a static/serverless
site (Netlify).

## Features

**App shell**

- Start screen — New Game / Continue / Load Game / Settings
- Save & Load — 3 save slots stored server-side in SQLite
- Autosave — binds to your current slot once you save/load (interval configurable)
- Settings — sound, animations, autosave + interval (persisted in SQLite)

**Gameplay** — bird's-eye surface fishing

- Watch the water from above: **disturbance rings** appear where a fish _might_
  be (clicking one casts at a mystery target — sometimes it's just empty water)
- **Jumping fish** surface occasionally — they're visible and have a catch-chance
  bonus, but vanish quickly, so pounce fast
- **Fish belong to habitats.** Each water has its own set of **Nordic fish**
  (Norwegian names included). You begin in **A Quiet Creek** with only trivial
  fish; richer waters hold bigger, heavier, more valuable species.
- You fish from a **bank** at the bottom of the scene where the angler stands and
  casts out. Fish sit at a **distance** from the bank based on their weight —
  heavier fish lurk further out.
- Your **cast range** is a half-circle radiating from the angler; only spots
  inside it are reachable (clicking outside the range does nothing — the fish
  stays). **Drag the angler** along the bank to reposition and reach fish
  surfacing off to one side.
- Scenes are **static** — upgrading the rod grows the cast radius but never
  moves or zooms the scene. Narrow waters (the creek, lake and river) show
  **both banks**; open waters (fjord, coast, deep) run to the horizon.
- **You catch fish, not money.** Every landed fish has an individual **weight**
  and a **market value**; a reward card announces it ("You caught a Pike! 4.2kg ·
  sells for $38"). Caught fish pile up in your **bucket**.
- **Sell at the market.** Open the 🏪 Market to see your haul by species and
  **Sell all** for **coins ($)** — the currency you spend on gear and new waters.
- **Three ways to fail a cast:**
  - the fish is **too far** to reach with your current rod,
  - it's **too heavy** for your rod and the line snaps, or
  - it simply wriggles off (base **catch chance**)
- Upgrades:
  - **Stronger Rod** — casts **further** (grows the half-circle reach) _and_ lands
    **heavier** fish. Fish spawn all over the lake, so a bigger reach is always
    pulling more of them within range.
  - **Fishing Lure** — _attracts_ fish: more bites, faster, more jumps, fewer
    empty casts, and a bias toward bigger fish
  - **Stronger Line** — raises catch chance toward 100% (eventually never fail)
  - **Fishing Pole** — multiplies the value of every fish you land
  - **Float & Rod** — a passive set line that auto-catches fish per minute,
    hands-free (no clicking), scaling with how many you own
- **Habitats** — unlock and switch between 6 waters (A Quiet Creek → Forest Lake →
  Lowland River → The Fjord → Coastal Skerries → The North Atlantic); each
  multiplies value, holds heavier fish, and has its own top-down theme

**Look & feel** — 16-bit retro: pixel fonts (Press Start 2P / VT323), chunky
beveled panels and buttons, a tiled-water grid, CRT scanlines, and stepped
sprite animations. The water decorations and the angler are hand-authored
pixel-art SVG sprites in [`src/lib/sprites`](src/lib/sprites/index.ts).

## Tech

| Concern     | Choice                                                       |
| ----------- | ------------------------------------------------------------ |
| Framework   | SvelteKit 2 + Svelte 5 runes, `@sveltejs/adapter-netlify`    |
| Persistence | `localStorage` (client-side) — 3 save slots + settings       |
| State       | Reactive runes stores in `src/lib/game/*.svelte.ts`          |

## Commands

```sh
npm install
npm run dev      # dev server (http://localhost:5173)
npm run build    # production build (outputs to build/ + .netlify/)
npm run check    # svelte-check / type-check
```

## Deploying to Netlify

The app is fully client-side, so there's no backend to run. With
`@sveltejs/adapter-netlify` configured and `netlify.toml` in place, point Netlify
at this repo and it auto-detects SvelteKit:

- **Build command:** `npm run build`
- **Publish directory:** `build`

Saves live in each visitor's browser (`localStorage`), so they're per-device and
not shared across browsers.

## Project layout

```
src/
  lib/
    game/                 # game domain
      config.ts           # habitats + upgrade tuning
      state.svelte.ts     # reactive game store + GameSnapshot
      settings.svelte.ts  # reactive settings store
      saves.ts            # localStorage persistence (save slots + settings)
      format.ts           # number/time formatting
      Scene.svelte        # top-down water: spawns rings + jumping fish, resolves catches
      Shop.svelte         # rod / line / lure / pole / float shop
      Market.svelte       # sell your bucket of fish for coins
      CatchReward.svelte  # "you caught a …" reward card
      HabitatPicker.svelte
      StatBar.svelte
    sprites/index.ts      # hand-authored pixel-art SVG sprites
    ui/                   # Modal, Toaster, SaveSlots, toast store
  routes/
    +page.svelte          # start screen
    game/+page.svelte     # the game (ssr disabled)
    settings/+page.svelte
```

## How saving works

The game is a single client-side runes store. Saving serialises a JSON snapshot
into `localStorage` under three slots (plus a settings key); loading reads it back
and hydrates the store. No server or database is involved — see
[`src/lib/game/saves.ts`](src/lib/game/saves.ts).
