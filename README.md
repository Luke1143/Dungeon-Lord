# Dungeon Lord (GODHAND)

Dungeon-Keeper-style browser game. You are the Dungeon Lord: dig, build rooms, keep your horde happy, and fend off the heroes until you conquer the world portal.

- `index.html` - the game (open it in a browser); it loads `style.css`, the level game in `game/` and the other scripts next to it
- `docs/design.md` - the design document: vision and roadmap, the rules of the level and the campaign, creatures, combat, balance, technology (start here)
- `CLAUDE.md` - working notes for Claude Code sessions
- `LICENSE` - MIT license (code and documentation)
- `LICENSE-ART` - CC0 dedication (graphics)

## License

- **Code and documentation** (`index.html`, `docs/`, ...): MIT, see `LICENSE`.
- **Graphics** (sprites, tiles, icons): CC0 1.0, see `LICENSE-ART`.
- Everything here is made for this project or freely licensed. Third-party parts, each with its license next to it:
  - `lib/three.min.js`: three.js (MIT, see `lib/three.LICENSE`), used by the 3D view.
  - `fonts/`: the fonts Cinzel and Inter (SIL Open Font License 1.1, see `fonts/OFL-*.txt`). They ship with the game, so it runs offline and loads nothing from other servers.
- Inspired by *Dungeon Keeper*, *Overlord* and *Dwarf Fortress*. This is an independent project. It is not affiliated with or endorsed by the makers or owners of those games, and it uses none of their names, art, code or sounds.
