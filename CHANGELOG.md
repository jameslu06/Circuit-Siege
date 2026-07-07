# Changelog

All notable changes to this project are documented in this file.

---

## [3.0.0] - 2026-07-06 — "Circuit Siege" rework

### Changed
- Rebranded and re-themed from a military tank game into **Circuit Siege**:
  combat "cores" fighting sentry bots in neon reactor grids. New name, new
  art direction, new palette — original expression to keep the project clear
  of other tank games' intellectual property.
- Renamed classes/files for the new theme: `Tank` → `PlayerBot`,
  `Opponent` → `EnemyBot`, `Laser` → `Bolt`, `Item` → `EnergyCell`,
  `MazeUnit` → `Wall`, `myFunctions` → `helpers`.
- Larger 480×480 arena for more room to maneuver.

### Added
- **6 hand-authored maze arenas**, each with a distinct layout and colour
  theme (`src/World/arenas.js`).
- **Arena / difficulty picker** on the main menu (click a tile, `1`–`6`, or
  `Space`); starting further right begins at a higher level.
- **Endless level progression** with a scaling difficulty curve — more,
  faster, tougher enemies each level, cycling the maps as it climbs.
- **Level-up system**: choose one of three upgrades after clearing each
  arena (Overclock, Reinforce, Thrusters, Railgun) — `src/Systems/upgrades.js`.
- **Three enemy AI archetypes** — rover (wander), hunter (chase), sentry
  (hold + snipe) — distinguishable by turret colour.
- **Scoring system** with kill/pickup/clear bonuses and a locally-saved
  best score.
- Safe spawn placement so bots and the player never start inside a wall.
- Star score icon and richer HUD (score, level, arena name).
- `CREDITS.md` documenting libraries, the original MIT codebase, and genre
  attribution.

### Fixed
- Enemies no longer grind against walls — added a short "bounce" heading
  after a blocked move.

---

## [2.0.0] - 2026-07-05 (original codebase)

Enemy AI, particle effects, laser shooting, battery pickups, health system,
screen shake, maze layout, restart, improved wall collision, `src/`
structure. (See `CREDITS.md`.)

## [1.0.0] - Initial version

Basic tank movement, shooting, wall collision, game-loop setup.
