// ============================================================
// UPGRADES — offered between levels. The player picks one each time
// they clear a level, so their core grows as the enemies do.
// ============================================================

const UPGRADES = [
  {
    id: "overclock",
    name: "OVERCLOCK",
    desc: "Fire faster",
    color: "#ffb64d",
    apply: (p) => {
      p.fireCooldownMax = Math.max(4, p.fireCooldownMax - 2);
    },
  },
  {
    id: "reinforce",
    name: "REINFORCE",
    desc: "+8 max hull, repair",
    color: "#ff5d73",
    apply: (p) => {
      p.maxHealth += 8;
      p.heal(12);
    },
  },
  {
    id: "thrusters",
    name: "THRUSTERS",
    desc: "Move faster",
    color: "#4dd0ff",
    apply: (p) => {
      p.speed = Math.min(3.6, p.speed + 0.4);
    },
  },
  {
    id: "railgun",
    name: "RAILGUN",
    desc: "Faster bolts",
    color: "#4dff9e",
    apply: (p) => {
      p.boltSpeed = Math.min(11, p.boltSpeed + 1.2);
    },
  },
];

// Pick `n` distinct random upgrades to offer.
function rollUpgrades(n = 3) {
  const pool = UPGRADES.slice();
  const out = [];
  while (out.length < n && pool.length) {
    out.push(pool.splice(Math.floor(random(pool.length)), 1)[0]);
  }
  return out;
}
