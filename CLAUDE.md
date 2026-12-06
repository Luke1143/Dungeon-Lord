# Dungeon Lord

Browser game. `index.html` holds the page and loads the scripts in order; the level game is in `game/` (numbered files, split from the old inline script in December 2026, they share their names: a function is only known once its file has loaded, `tests/load-order.js` checks it), the other parts (Ludus, arena, 3D view, figures, ...) are the `.js` files at the top level; `style.css` the look of the page. The design: `docs/design.md`, the one design document (since December 2026 every older doc is merged into it): vision, roadmap, campaign, level, rooms, creatures, combat, desires, the Dungeon Lord, Ludus, look, balance, technology. Read the chapter before changing what it describes; level rules: chapter 4 (read it before changing game rules). Creatures and the words kind (Art), race (Rasse), class (Klasse), attributes (STR, DEX, INT, WIS) and combat values (Kampfwerte): chapter 6, checked against the code by `tests/creature-docs.js` (a new or retired kind gets its row in "Die Arten im Spiel").

## Working with the user
- Conversation in **German**. Code, identifiers, syntax and comments in **English**, uniformly (existing German comments get translated when touched). In-game text is written in German in the source; English (the default) comes from the translation layer `i18n.js` + `lang-en.js` (German → English dictionary, patterns with `{0}`), German is selectable in the main menu. New UI text: write it in German in the code and add the English line to `lang-en.js`; test with `I18N_MISSES` in the browser console.
- The user has minimal programming experience. Claude writes, tests and pushes everything and decides details on its own judgement.
- The design document is kept true (the user, December 2026: no more docs that contradict each other): a change that touches a rule, a number or a plan in `docs/design.md` changes the document in the same commit; where text and code disagree, the code holds until the user decides, and the text follows. No second doc beside it (no diary: what was built goes to its rule, what comes next to the roadmap, chapter 2). Code comments cite it by section title, not number: docs/design.md, "Die Vault" (`tests/docs.js` checks every title finds its heading, the numbering, the contents and the references by number).

## Principles (from the design doc)
- One verb: everything is `interact()`. Recipes belong to the target. New content = new table entry, not new code branches.
- Rooms are foremen (assign jobs), creatures have wishes. Possession-proof: anything the AI can do, the player can do the same way.
- Deterministic apart from hit rolls; everything visible in the world.
- Style rule (user, November 2026): creatures have hands that hold what they carry (a weapon's grip sits in the fist) and swing with it; nobody swings what they do not hold. The hand leads: it moves on its own, and the arm (since late November 2026, the SVG figures) only links it to the shoulder without a will of its own (two bones, inverse kinematics, `armParts` in `svg-rig.js`). No baked-in tools. The legacy pixel sprites still follow the old rule (no hands, the held item is the hand, an empty-handed action is a swing arc effect, see `anim.js`) until they are replaced.
- Art direction (user, November 2026): the game moves to SVG figures built from moving parts (`svg-rig.js`, a kit of creature kinds sharing parts, motion and stats), in the grim style; they are drawn as pixel sprites (48 or 64 px depending on the kind, smoothly upscaled). Everything is replaced step by step; the pixel sprites stay as legacy until then.
- Open source: only own or freely licensed content (code MIT, graphics CC0, see `LICENSE`, `LICENSE-ART`). No third-party assets, libraries or fonts without a clear free license. Do not use names, art or sounds from other games.

## Code rules (code review, December 2026: docs/design.md, "Das Code-Review")
- Random numbers of the simulation come from `rand()` (the stream in `state.rng`, saved with the level; a level is made from its place's seed through `withRandom`). `Math.random` only for what is only for the look (sparks, jitter, blinking). Never override `Math.random`. `tests/determinism.js` checks it.
- A field on a creature that is only for the look and must not be saved begins with `_` or goes into `SAVE_LOOK_FIELDS`. Everything else in `state` is saved as it is (`saveSnapshot`).
- Where a tile's `room` is set, call `roomsChanged()` (rooms are cached, `computeRooms`/`roomAt`).
- `?dev` in the address (every test uses it): an error stops the game instead of being played past.
- New creatures through `createCreature` (game/08), how a kind thinks in `BRAINS` (game/13), what a tile offers and does in `RECIPES` (game/07), lasting effects in `TIMED_EFFECTS` (game/13). The simulation never reads what the drawing sets (ESLint checks).
- `index.html` loads every file with a version stamp (`?v=` and the start of its hash; `node tools/stamp.js`, which `tests/run.sh` runs first), so a browser never runs old and new files together (GitHub Pages caches them for ten minutes). New files get theirs the same way.
- A change that should not change the game (a refactor): `node tools/golden.js record` before, `compare` after.
- Never sort with a random comparator (`sort(()=>rand()-0.5)`): use `shuffle()` (ESLint checks).
- The simulation and the making of worlds and levels compute with `DMath` (`dmath.js`), not `Math.pow`/`exp`/`log`/`hypot`/`sin`/`cos`/... or `**`: each engine approximates those its own way, and a seed must play the same game in every browser (ESLint checks; `tests/headless.js` compares Node with Chromium).
- The world map is made from the seed at every load, never saved, and a save holds its places by number: a change to `buildWorld` that changes maps raises `WORLD_GEN` and keeps the old way for the saves made with it (`campaignWorld`, `ludus.worldGen`).
- What a creature chooses to do goes through the desires (`decide`, `TUNING`, game/13b-desires.js; how to tune: docs/design.md, "Die Wünsche im Code"; measure with `tools/tune.js`). Behaviour is tuned there, by numbers, not by new branches.

## Roadmap
Die Stufen, der Stand und die nächsten Schritte stehen in `docs/design.md`, Kapitel 2 (zuerst lesen). Kurzfassung:
1. Ein gutes Level: Balancing von Heldenwellen, Thronschaden, Kampf (Game Loop, Sieg und Niederlage stehen schon).
2. Kampagnen-Skelett: Startbildschirm, Overworld mit wenigen Leveln, Ergebnis und Dungeon-Lord-Fortschritt zwischen Leveln.
3. Volle Kampagne (~10 Level mit Quirks und Nebenzielen, Finale), danach New Game Plus.
4. Später: Dungeon Lord als Figur, Tutorial, mehr Ton, Module (`import`/`export`) statt geteilter Namen (`index.html` ist seit Dezember 2026 in `game/` aufgeteilt).

## Tests
Browser tests in `tests/` (Playwright) and ESLint: `tests/run.sh` after every change to game code (it runs `npm ci` first in a fresh checkout), `tests/run.sh shots` for screenshots into `tests/out/`. New checks go there, not into throwaway scripts (see `tests/README.md`).
The measuring tools (`tools/tune.js`, `golden.js`, `autoplay.js`: a computer player plays whole levels, the balance) play without a browser (`tools/headless.js`: the game in Node, the same bit for bit, on all cores; `BROWSER=1` plays in Chromium).

## Git
Develop on the branch given by the session; push when done so the user can `git pull`.
