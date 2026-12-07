# Aquarium

A calm pixel-art aquarium that lives in a browser tab. Keep it in the corner of your screen while you watch something, and give your fish a little care from time to time.

There are no coins, no timers to beat and no penalties. Fish never die; a tired tank just looks a little dull until you tend to it.

## Play

**<https://zeytinlikraker.github.io/Aquarium/>**

Open it in any modern browser. Phaser is loaded from a CDN, so there is nothing to install or build.

## How it works

- **One tank, four styles.** Choose Freshwater, Reef, Cold Water or Night, and switch whenever you like. Each style remembers its own decor and fish.
- **Decor.** Six ready-made slots per tank. Tap *Decor*, then a slot, and pick something to place there.
- **Fish.** Tap *Fish* to add or remove species that suit the current tank. A tank holds a capacity of 12; big fish like the flowerhorn and koi take two.
- **Feed.** Tap *Feed* or tap the water to drop a flake. Fish that are hungry eat it; full fish ignore it, and wasted flakes cloud the water.
- **Clean.** Tap *Clean* and a sponge wipes the glass. A dirty tank slowly shows murk and algae.
- **Fish tap.** Tapping a fish makes it dart away and blow a few bubbles.
- **Time of day.** The tank lighting follows your clock (morning, day, evening, night). Settings let you pick a fixed time, dim the screen, and set volume and lofi music separately.
- **Away from the tank.** Food and cleanliness drift down slowly, even while the tab is closed (up to 8 hours, never below 15%). When you come back you get a gentle hello, never a scolding.

Progress is saved in your browser's local storage, with a backup copy.

## Under the hood

- Phaser 3.60 with plain ES modules. No bundler, no framework.
- No image or sound files. All pixel art is drawn in code on small canvases, and all audio, including the generative lofi, is synthesized with the Web Audio API.
- `GameState` is the single source of truth; game rules live in `src/systems/` as pure functions, data in `src/data/`, visuals in `src/objects/`, DOM panels in `src/ui/`, and all text in `src/i18n/`.

```
node --test
```

runs the unit tests (Node 20 or newer).
