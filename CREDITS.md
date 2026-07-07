# Credits & Attribution

Circuit Siege is an original re-theme and rebuild. This file records what it
is built on and who deserves credit, so the project stays honest about its
lineage and stays clear of anyone else's intellectual property.

## Libraries

- **p5.js** — creative-coding / rendering library. Licensed under LGPL-2.1.
  <https://p5js.org/>
- **p5.sound** — audio addon for p5.js (used for the oscillator sound
  effects). Part of the p5.js project.
- **p5.collide2d** — 2D collision-detection helpers by Ben Moren.
  <https://github.com/bmoren/p5.collide2D>

These are loaded from a CDN in `index.html`.

## Original codebase

The game engine (movement, collision resolution, particle system, health
bars, HUD panels) is derived from an open-source p5.js maze-combat game
released under the MIT License by **jameslu06**. The MIT License permits
modification and redistribution provided the original copyright notice is
kept — it is preserved in `LICENSE`.

Circuit Siege changes the game substantially on top of that base:

- a new name, theme, and art direction (combat "cores" / reactor grids
  instead of military tanks);
- six all-new, hand-authored maze layouts, each with its own colour theme;
- a level-based, endlessly-scaling progression system;
- a between-levels upgrade/level-up system;
- three distinct enemy AI archetypes (rover / hunter / sentry);
- a scoring system with locally-saved best score;
- a menu with an arena / difficulty picker.

## Genre note (why there's no copyright problem)

The top-down "drive a vehicle through a maze and shoot the other vehicles"
format is a long-established video-game *genre*, going back to Atari's
**Combat** (1977) and Namco's **Battle City / Tank 1990** (1985), and more
recently the *Tanks!* mode in Nintendo's **Wii Play** (2006).

Game **mechanics and genres are not protected by copyright** — only specific
expression is: a particular game's name, artwork, characters, sounds,
level/map designs, and code. Circuit Siege therefore deliberately uses:

- an original name and art theme (not "Tanks", "Battle City", etc.);
- entirely original maze/level layouts;
- original code and assets (built on the MIT-licensed base above).

Those creators and titles are acknowledged here as genre inspiration only.
No names, artwork, level designs, audio, or code from any commercial tank
game have been copied.

## Your contribution

If you're extending this further, add yourself to `LICENSE` and this file as
a contributor.
