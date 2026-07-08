# Circuit Siege

A fast, top-down arena shooter built with [p5.js](https://p5js.org/). You
pilot a combat **core** through neon reactor grids, clearing every hostile
sentry bot to advance. Each level cycles through a different maze and turns
up the heat — more bots, faster bots, smarter bots — and every time you
clear an arena you pick an **upgrade** to keep your core in the fight.

It's an original re-theme and rebuild of an open-source p5.js maze-combat
game (see `CREDITS.md`), reworked into a level-based, endlessly-scaling
roguelite with multiple arenas and a progression system.

## Features

- **6 hand-built arenas**, each with its own maze layout and colour theme
- **Pick your starting arena** from the menu — further right = harder start
- **Endless level progression** — the challenge keeps climbing after you
  clear all six maps
- **Level-up system** — choose an upgrade (Overclock, Reinforce, Thrusters,
  Railgun) each time you clear an arena
- **Three enemy AI archetypes** — rovers wander, hunters chase you down, and
  sentries hold position and snipe on sight (readable by turret colour)
- **Scoring + best-score saving** (kept locally in your browser)
- Particle bursts, screen shake, floating health bars, and oscillator-based
  sound effects — no external audio files needed
- Smooth, locked 60fps gameplay

## Controls

| Action | Keys |
| --- | --- |
| Move | Arrow keys or `W` `A` `S` `D` |
| Fire | `Space` |
| Choose upgrade | Click a card, or `1` / `2` / `3` |
| Pick arena (menu) | Click a tile, `1`–`6`, or `Space` for arena 1 |
| Back to menu (after a run) | `R` |

## How to run

No build step. Just open `index.html` in any modern browser. (If sound
doesn't play immediately, click once — browsers require a user gesture
before starting audio.)

**Another Option — GitHub Pages:** 

1. Push this folder to a GitHub repository.
2. **Settings → Pages → Source:** `main` branch, `/ (root)` folder → **Save**.
3. Your game goes live at `https://<your-username>.github.io/<your-repo-name>/`.

## Project structure

```text
Circuit-Siege/
├── index.html
├── style.css
├── sketch.js                 # main loop, states, menus, HUD, scoring
├── src/
│   ├── Player/
│   │   ├── PlayerBot.js       # the player's core (upgradeable stats)
│   │   └── EnemyBot.js        # enemy bots + AI archetypes
│   ├── Entities/
│   │   ├── Bolt.js            # pulse projectile
│   │   ├── EnergyCell.js      # heal/score pickup
│   │   └── Particle.js        # hit / explosion sparks
│   ├── World/
│   │   ├── Wall.js            # themeable maze wall
│   │   └── arenas.js          # the 6 maze layouts + difficulty curve
│   ├── Systems/
│   │   └── upgrades.js        # level-up upgrade definitions
│   └── Utils/
│       └── helpers.js         # collision, drawing & spawn helpers
├── README.md
├── CREDITS.md
├── CHANGELOG.md
└── LICENSE
```

## Ideas for later

- More arenas and enemy types (bombers, shielded bots)
- Weapon variants (spread shot, piercing bolt)
- Boss waves every few levels
- Touch controls for mobile
- An online leaderboard

## Credits

See `CREDITS.md`. Circuit Siege is built on p5.js and its `p5.sound` and
`p5.collide2d` addons, and derives its engine from an MIT-licensed
open-source tank game.
