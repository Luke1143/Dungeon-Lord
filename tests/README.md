# Tests

Browser tests with Playwright and Chromium: they open `index.html` from this checkout, play a little and look for errors.
In the cloud sessions Node and Playwright are installed globally; elsewhere: `npm ci && npx playwright install chromium`, then `npm test`. GitHub runs them on every push (`.github/workflows/tests.yml`).

```
tests/run.sh            # smoke, work, emoji (about a minute); exit code 1 when one fails
tests/run.sh shots      # plus screenshots of the main views into tests/out/ (not in git)
NODE_PATH=$(npm root -g) node tests/shots.js arena,ludus   # only some pictures (prefix of the file name)
```

| Test | What it checks |
|---|---|
| `load-order.js` | the scripts of `index.html` load one after another: no code that runs while a file loads calls a function of a later file (no browser, it parses the scripts) |
| `smoke.js` | menu, a campaign level (400 ticks, 2D and 3D, the imps as SVG figures front and back, the legacy pixel sprites), an arena match in 3D with fog, a Ludus bout to the end, no missing translations (`I18N_MISSES`) |
| `work.js` | forge station, smelter (bellows, anvil) and digging at work; their effects (sparks, embers, chips) are emitted |
| `save.js` | saving and loading a level: everything comes back as it was (creatures of every kind with life, level and gear, imps, tiles, counters), what points to another creature points to the same one again, 300 ticks played on without errors or a life that is not a number; the cached rooms match a fresh count |
| `desires.js` | the desires (game/13b-desires.js): curves give their urgency (the needs point acts only on what a creature must), weights and a kind's factors decide the order of the deeds, a deed that finds nothing gives way, food is weighed with its way, rooms in sight are remembered and told on in a chat, a deed of an unknown room is passed over, the free time is weighed with its way, boredom sends the idle strolling, antics are drawn by lot, wages owed are a need, a fight that is over leaves no state behind, the inspector shows the weighing (a right click on an ork, and a lizard, a spider and a skeleton are shown too) |
| `hostility.js` | hostility: a grudge makes two of one side foes and only while it lasts, a hunt ends with its grudge (an aim alone keeps nothing alive), a blow in an arena duel leaves no grudge, one outside does |
| `pastimes.js` | the free time of the kinds without preferences: a hurt undead goes to mend on the graveyard (its wounds close there and nowhere else, it leaves when whole), a free one keeps vigil beside a grave (one with a dead in it first; a watched grave ages faster), the living take neither, the demon likes the lava best and finds it, the dragon the hoard (none when it is empty) |
| `beasts.js` | the beasts' own ways: a beast claiming its bed stays at it until the bed is its own, a hungry spider hunts a fly of the dungeon and eats it (the eaten fly is not ticked again in that tick; a fly in the hand is not hunted), a full one lurks in a dark corner (an alcove off the corridor) and leaves it again, the lizard walks to the water's edge, a lone brood to the lava's, a brood far from its pack goes to it; a laid table in the tavern is found by an ork, not by a lizard |
| `determinism.js` | the same place started twice comes out the same; a saved level played on twice from the save ends in the same state (the simulation draws only from `rand()`, never from `Math.random`, the clock or the drawing); a campaign and a Ludus run keep the world maker they began with (`WORLD_GEN`: an old save, loaded again, shows its old map) |
| `headless.js` | the game without a browser (`tools/headless.js`, for the measuring tools) plays as in Chromium, bit for bit: the world maps of four seeds, the numbers of `DMath`, the saves after a fight in the test dungeon and after a place played alone (in the browser, frames are drawn between the steps) |
| `ludus.js` | the Ludus tour without the match screen: ladder, pit (no gold, loot), arena, rent paid and unpaid, a whole tournament, travelling on; the living world runs along (gladiators fight each other every evening) |
| `comments.js` | no comment after code swallows more code on its line (it hid the 3D hand, the lights and parts of figures) |
| `banner.js` | the banner: the creatures that want to fight gather at it; the good side sends no waves, its recruits wait until the keep plants its banner; a keep with waves goes once its next wave stands (not each recruit alone), a keep with forces starts with a guard at the portal, every region that recruits plans a hatchery; where the hand and spells work (on enemy ground: own creatures yes, gold and putting down no; a foe on its feet never, an unconscious one yes) |
| `bridge.js` | a bridge queued whole in one drag and by a single click, built from the shore, the ground beyond claimed |
| `places.js` | place recipes: every place gets its traits, only working ones are rolled, exclusions hold, no modifier is the most common; every level starts with its recipe; the entrance is in reach of the throne by digging; every gate and the capital have their boss, in reach by digging and bridging |
| `rooms.js` | rooms after the user's room list: ideas from several finds (5 corpses, an unhappy creature and a chicken, two warriors, a corpse killed by its own side, an armed creature), costs per tile and metal for the prison, the tavern (imps cook, creatures eat at a table), the bathhouse (imps stoke, the hurt soak and heal), the hatchery fed with no chickens, a book over an ability book, gold far from home left, an enemy room taken as a whole |
| `motion.js` | smooth movement: the drawn figure walks the tiles the logic stepped through (no corner cut), glides when the logic steps in bursts, jumps on a teleport |
| `prison.js` | the prison: without food a prisoner starves (a corpse), with the imps' chickens he comes over, two hungry ones fight over a chicken |
| `agent.js` | the agent mode: menu, world map, a level by press/place/drag/step, look() holds map and creatures, time moves only by step, a recorded run replays to the same state |
| `emoji.js` | which emojis still reach the screen as emojis on the main screens (`STRICT=1` fails on any) |
| `ludus-walk.js` | the Ludus through its real page (clicks): new school, map, ladder, arena, pit, a bout, a tournament with its rounds, the map, a debt, the region's dungeon (all rooms, everyone in it, a real click on a stranger), a gladiator's card, the sheet, temple and bath, an offer, a stranger asking to join, the end of a run; pictures `walk-*.png` (part of `run.sh shots`) |
| `shots.js` | screenshots: menu, world map (also revealed), dungeon 2D/3D, toolbar, panel, bedrock, gold and ore piles from two camera turns, the creature list, portal, arena layouts, Ludus, options |

Every test opens the game with `?dev` (developer mode): an error stops the game where it happened instead of being reported and played past.
Every test plays in the same world (`Testwelt`, the menu's seed): the simulation is deterministic, so a test that fails fails again the same way. `SEED=Moorhafen tests/run.sh` tries another world (a failing test names its world). The Ludus still rolls with `Math.random`: `ludus.js` opens the page with `open({ seedRandom })`, which seeds `Math.random` before the page loads (test only; the level's simulation has its own stream).

`lib.js` holds what they share: `open()` (browser, page, collected errors), `buildScene()` (a test dungeon with rooms and creatures next to the throne),
`startArena(layout)`, `shot()`, `finish()`. Any page error or console error fails a test.

**Agent mode** (`agent.js`): with `?agent` in the address (also on the published page, https://luke1143.github.io/Dungeon-Lord/?agent once merged) the game offers `window.DLAgent`: `look()` (what a player sees, as text: values, goal, new messages, own creatures, heroes in sight, the map of what was seen, the visible buttons), `press(label)`, `choose`, `place`, `tile(x,y[,'right'])`, `drag`, `key`, `step(n)` (time only moves here), `draw()`, `history()`/`replay()` (the run with a seeded random, played again to the same state). Every action goes through the player's own handlers. `tests/agent.js` checks it.
`tools/agent-mcp.js` offers the same as an MCP server (stdio, a browser page per `tester`): `claude mcp add dungeon-lord -- node tools/agent-mcp.js`, or with `DL_GAME_URL=https://luke1143.github.io/Dungeon-Lord/` the published game. `AGENT=1 tools/playtest-server.js` gives it over HTTP (`curl --data 'look()' localhost:PORT/agent`).

Playtests by hand or by an agent: `tools/playtest-server.js <port> <out-dir>` keeps one browser with the game open and takes commands over HTTP (`shot`, `click`, `key`, `wait`, `text`, `errors`, `report`, ...; see the head of the file). Game time stands still between commands and only moves on `wait`, so thinking costs no game time. Reports of playtests are in `docs/playtests/`.

Longer measurements (balancing) and picture sheets are in `tools/` (`look-sheet.js`: effects and figure looks; `light-scene.js`: the imps under different light): `autoplay.js`, `ludus-tour-bot.js` (plays whole Ludus runs).
`tune.js` (how the horde spends its time, see `docs/desires.md`), `golden.js` (the safety net for refactors) and `autoplay.js` (a computer player plays whole levels from their start: the balance of a level, see `docs/dev-notes.md`; `DEFEND=1`: it only builds and defends) play without a browser: `tools/headless.js` runs the game in Node, the same bit for bit (`headless.js` above checks it), offers what `lib.js` offers (`open()`, `page.evaluate`, `waitForTimeout`, `click`, ...) and plays jobs on all cores (`runJobs`; `JOBS=n` limits them). `BROWSER=1` plays them in Chromium.
