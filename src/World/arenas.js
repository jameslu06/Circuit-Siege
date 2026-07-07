// ============================================================
// ARENAS — original maze layouts + difficulty progression.
//
// Every layout here is hand-authored for Circuit Siege. Walls are
// [x, y, w, h] on the 480×480 grid. Each arena has its own colour
// theme so the maps read as distinct places.
// ============================================================

const ARENAS = [
  {
    name: "IGNITION BAY",
    theme: {
      bg: "#201a17",
      grid: "rgba(255,180,90,0.05)",
      wall: "#6b4a2f",
      wallEdge: "#3a2416",
      accent: "#ff9d4d",
    },
    walls: [
      [60, 120, 48, 240],
      [372, 120, 48, 240],
      [160, 40, 160, 44],
      [160, 396, 160, 44],
      [204, 204, 72, 72],
    ],
  },
  {
    name: "CROSS CIRCUIT",
    theme: {
      bg: "#141b26",
      grid: "rgba(90,180,255,0.05)",
      wall: "#2f4a6b",
      wallEdge: "#16243a",
      accent: "#4dd0ff",
    },
    walls: [
      [228, 40, 24, 150],
      [228, 290, 24, 150],
      [40, 228, 150, 24],
      [290, 228, 150, 24],
    ],
  },
  {
    name: "THE COMBS",
    theme: {
      bg: "#14261a",
      grid: "rgba(120,255,150,0.05)",
      wall: "#2f6b3f",
      wallEdge: "#163a20",
      accent: "#4dff9e",
    },
    walls: [
      [60, 90, 90, 24],
      [230, 90, 90, 24],
      [140, 190, 90, 24],
      [300, 190, 90, 24],
      [60, 290, 90, 24],
      [230, 290, 90, 24],
      [140, 380, 90, 24],
    ],
  },
  {
    name: "SPIRAL CORE",
    theme: {
      bg: "#1c1426",
      grid: "rgba(200,120,255,0.05)",
      wall: "#4a2f6b",
      wallEdge: "#28163a",
      accent: "#c47dff",
    },
    walls: [
      [120, 120, 240, 18],
      [120, 138, 18, 200],
      [138, 320, 200, 18],
      [320, 200, 18, 138],
    ],
  },
  {
    name: "THE GAUNTLET",
    theme: {
      bg: "#1a1e24",
      grid: "rgba(200,220,255,0.05)",
      wall: "#4b5568",
      wallEdge: "#242a35",
      accent: "#9db4d8",
    },
    walls: [
      [110, 0, 20, 340],
      [230, 140, 20, 340],
      [350, 0, 20, 340],
    ],
  },
  {
    name: "SCATTERFIELD",
    theme: {
      bg: "#26141a",
      grid: "rgba(255,90,120,0.05)",
      wall: "#6b2f3f",
      wallEdge: "#3a1620",
      accent: "#ff5d73",
    },
    walls: [
      [80, 80, 40, 40],
      [360, 80, 40, 40],
      [220, 140, 40, 40],
      [120, 240, 40, 40],
      [320, 240, 40, 40],
      [80, 360, 40, 40],
      [360, 360, 40, 40],
      [220, 320, 40, 40],
    ],
  },
];

// How many distinct hand-made maps exist.
const ARENA_COUNT = ARENAS.length;

// Build the live Wall objects for a given arena.
function buildWalls(arena) {
  return arena.walls.map((r) => new Wall(r[0], r[1], r[2], r[3], arena.theme));
}

// Returns the tuned parameters for a level. `level` is 0-based; the
// map cycles through the arenas while the challenge keeps climbing,
// so play never "runs out" and always gets harder.
function getLevelConfig(level) {
  const arena = ARENAS[level % ARENA_COUNT];

  const enemyCount = clamp(2 + Math.floor((level + 1) / 2), 2, 7);
  const enemySpeed = clamp(1.0 + level * 0.08, 1.0, 2.2);
  const enemyHealth = clamp(20 + level * 5, 20, 60);
  const fireInterval = clamp(90 - level * 6, 32, 90); // frames between shots
  const boltSpeed = clamp(4.5 + level * 0.15, 4.5, 7);

  return {
    level,
    arena,
    enemyCount,
    enemySpeed,
    enemyHealth,
    fireInterval,
    boltSpeed,
  };
}

// Decide an enemy archetype. Rovers dominate early; hunters and sentries
// are mixed in as levels climb, so the *behaviour* gets tougher too.
function pickArchetype(level, index) {
  if (level === 0) return index === 0 ? "hunter" : "rover";
  const roll = random();
  if (level < 3) {
    if (roll < 0.5) return "rover";
    if (roll < 0.85) return "hunter";
    return "sentry";
  }
  if (roll < 0.3) return "rover";
  if (roll < 0.7) return "hunter";
  return "sentry";
}
