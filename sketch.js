// ============================================================
// CIRCUIT SIEGE — main game loop & state machine
//
// States: "menu" | "playing" | "levelup" | "gameover"
// Endless progression: clear every bot in an arena to advance a level,
// choose an upgrade, and drop into a harder arena. Play never "runs
// out" — the challenge keeps climbing.
// ============================================================

const W = 480;
const H = 480;

let player;
let bolts = [];        // player bolts
let enemyBolts = [];
let cells = [];        // energy cells
let enemies = [];
let walls = [];
let particles = [];

let currentArena = null;
let level = 0;         // 0-based level index
let score = 0;
let bestScore = 0;
let shake = 0;

let state = "menu";
let offeredUpgrades = [];
let menuTiles = [];    // clickable arena tiles on the menu
let upgradeTiles = []; // clickable upgrade cards on the level-up screen

let fireSynth, hitSynth, pickupSynth;

function setup() {
  const c = createCanvas(W, H);
  c.parent(document.querySelector("main"));
  frameRate(60);
  textFont("Verdana");
  rectMode(CORNER);

  bestScore = loadBest();
  setupSound();
  buildMenuTiles();
}

// ---------- persistence (safe if storage is unavailable) ----------
function loadBest() {
  try {
    return parseInt(localStorage.getItem("circuitSiegeBest") || "0", 10) || 0;
  } catch (e) {
    return 0;
  }
}
function saveBest(v) {
  try {
    localStorage.setItem("circuitSiegeBest", String(v));
  } catch (e) {
    /* storage unavailable — keep best in memory only */
  }
}

// ---------- sound (oscillator-based, no audio files) ----------
function setupSound() {
  fireSynth = new p5.Oscillator("square");
  fireSynth.amp(0);
  fireSynth.start();
  hitSynth = new p5.Oscillator("sawtooth");
  hitSynth.amp(0);
  hitSynth.start();
  pickupSynth = new p5.Oscillator("sine");
  pickupSynth.amp(0);
  pickupSynth.start();
}
function playFireSound() {
  if (!fireSynth) return;
  fireSynth.freq(880);
  fireSynth.amp(0.1, 0.01);
  fireSynth.amp(0, 0.08, 0.01);
}
function playHitSound() {
  if (!hitSynth) return;
  hitSynth.freq(140);
  hitSynth.amp(0.16, 0.01);
  hitSynth.amp(0, 0.15, 0.01);
}
function playPickupSound() {
  if (!pickupSynth) return;
  pickupSynth.freq(660);
  pickupSynth.amp(0.14, 0.01);
  pickupSynth.freq(990, 0.12);
  pickupSynth.amp(0, 0.18, 0.12);
}

// ============================================================
// LEVEL SETUP
// ============================================================

// Start a brand-new run beginning at the chosen arena index.
function startRun(arenaIndex) {
  score = 0;
  level = arenaIndex;
  player = new PlayerBot(W / 2 - 10, H / 2 - 10);
  loadLevel(level);
  state = "playing";
  resumeAudio();
}

// Build the world for the current level (keeps the existing player).
function loadLevel(lvl) {
  const cfg = getLevelConfig(lvl);
  currentArena = cfg.arena;

  walls = buildWalls(cfg.arena);
  bolts = [];
  enemyBolts = [];
  particles = [];
  shake = 0;

  // place the player in a safe open spot near the centre
  const spawn = findFreeSpawn(walls, player.w, [], 0);
  player.x = spawn.x;
  player.y = spawn.y;

  // spawn enemies away from the player and from each other
  enemies = [];
  const avoid = [player];
  for (let i = 0; i < cfg.enemyCount; i++) {
    const s = findFreeSpawn(walls, 20, avoid, 90);
    const type = pickArchetype(lvl, i);
    const e = new EnemyBot(s.x, s.y, cfg, type);
    enemies.push(e);
    avoid.push(e);
  }

  // one energy cell to start
  cells = [];
  spawnCell();
}

function spawnCell() {
  const s = findFreeSpawn(walls, 20, [player], 40);
  cells.push(new EnergyCell(s.x, s.y));
}

function resumeAudio() {
  if (getAudioContext().state !== "running") getAudioContext().resume();
}

// ============================================================
// MAIN LOOP
// ============================================================

function draw() {
  drawBackground(currentArena ? currentArena.theme : null);

  if (state === "menu") {
    drawMenu();
    return;
  }

  push();
  if (state === "playing") updateGame();
  if (shake > 0) translate(random(-shake, shake), random(-shake, shake));
  drawWorld();
  pop();

  drawHUD();

  if (state === "levelup") drawLevelUp();
  else if (state === "gameover") drawGameOver();
}

function drawBackground(theme) {
  background(theme ? theme.bg : "#12141a");
  push();
  stroke(theme ? theme.grid : "rgba(255,255,255,0.04)");
  strokeWeight(1);
  for (let x = 0; x <= width; x += 20) line(x, 0, x, height);
  for (let y = 0; y <= height; y += 20) line(0, y, width, y);
  pop();
}

// ============================================================
// GAMEPLAY UPDATE
// ============================================================

function updateGame() {
  if (shake > 0) shake *= 0.85;
  if (shake < 0.05) shake = 0;

  // ---- energy cell pickup ----
  if (cells.length) {
    if (player.collides(cells[0])) {
      player.cells += 1;
      player.heal(6);
      score += 10;
      playPickupSound();
      spawnBurst(particles, cells[0].x + 10, cells[0].y + 10, color("#ffd541"), 10);
      cells.splice(0, 1);
      spawnCell();
    }
  }

  // ---- player movement ----
  const px = player.x;
  const py = player.y;
  player.move();
  player.stayInCanvas();
  resolveWallCollision(player, walls, px, py);

  // ---- enemies ----
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    const ex = e.x;
    const ey = e.y;
    const bolt = e.think(player, walls);
    e.stayInCanvas();
    resolveWallCollision(e, walls, ex, ey);
    // fully reverted => wedged against a wall => bounce off
    if (e.x === ex && e.y === ey) e.onBlocked();
    if (bolt) enemyBolts.push(bolt);
  }

  // ---- enemy bolts vs player ----
  for (let i = enemyBolts.length - 1; i >= 0; i--) {
    if (enemyBolts[i].collides(player)) {
      player.takeDamage(1);
      playHitSound();
      shake = 4;
      spawnBurst(particles, player.x + 10, player.y + 10, color("#ff5d5d"), 6);
      enemyBolts.splice(i, 1);
    }
  }

  // ---- player bolts vs enemies ----
  for (let i = bolts.length - 1; i >= 0; i--) {
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (bolts[i] && bolts[i].collides(enemies[j])) {
        enemies[j].takeDamage(1);
        playHitSound();
        spawnBurst(particles, enemies[j].x + 10, enemies[j].y + 10, color("#ffb64d"), 6);
        bolts.splice(i, 1);
        if (enemies[j].health <= 0) {
          spawnBurst(particles, enemies[j].x + 10, enemies[j].y + 10, color("#ff9d4d"), 20);
          score += 25 + level * 5;
          shake = 5;
          enemies.splice(j, 1);
        }
        break;
      }
    }
  }

  // ---- move + cull bolts (back-to-front) ----
  for (let i = enemyBolts.length - 1; i >= 0; i--) {
    enemyBolts[i].move();
    if (enemyBolts[i].isOffscreen() || walls.some((m) => enemyBolts[i].collides(m))) {
      enemyBolts.splice(i, 1);
    }
  }
  for (let i = bolts.length - 1; i >= 0; i--) {
    bolts[i].move();
    if (bolts[i].isOffscreen() || walls.some((m) => bolts[i].collides(m))) {
      bolts.splice(i, 1);
    }
  }

  // ---- particles ----
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].isDead()) particles.splice(i, 1);
  }

  // ---- lose / advance ----
  if (player.health <= 0) {
    endRun();
  } else if (enemies.length === 0) {
    // level cleared -> bonus, then offer an upgrade
    score += 50 + level * 10;
    playPickupSound();
    offeredUpgrades = rollUpgrades(3);
    buildUpgradeTiles();
    state = "levelup";
  }
}

function endRun() {
  state = "gameover";
  if (score > bestScore) {
    bestScore = score;
    saveBest(bestScore);
  }
}

// ============================================================
// WORLD DRAW
// ============================================================

function drawWorld() {
  for (const w of walls) w.show();
  if (cells.length) cells[0].show();
  if (player) player.show();
  for (const e of enemies) e.show();
  for (const b of enemyBolts) b.show();
  for (const b of bolts) b.show();
  for (const p of particles) p.show();
}

// ============================================================
// HUD
// ============================================================

function drawHUD() {
  push();

  // hull, top-left
  drawPanel(6, 6, 118, 24);
  drawHeartIcon(19, 18, 6, "#ff5d73");
  drawHealthBar(30, 11, 86, 14, player.health / player.maxHealth);

  // energy cells, under hull
  drawPanel(6, 34, 54, 22);
  drawBoltIcon(20, 45, 6, "#ffd541");
  fill(255);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(13);
  text(player.cells, 33, 46);

  // score, next to cells
  drawPanel(66, 34, 96, 22);
  drawStarIcon(80, 45, 6, "#ffe35a");
  fill(255);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(12);
  text(score, 92, 45.5);

  // enemies remaining, top-right
  const label = enemies.length + " left";
  textSize(12);
  const panelW = textWidth(label) + 34;
  drawPanel(width - panelW - 6, 6, panelW, 22);
  fill("#ff8f7d");
  noStroke();
  ellipse(width - panelW + 6, 17, 9, 9);
  fill(255);
  textAlign(LEFT, CENTER);
  text(label, width - panelW + 16, 17.5);

  // level + arena name, top-right under enemies
  const acc = currentArena ? currentArena.theme.accent : "#fff";
  const info = "LVL " + (level + 1) + "  ·  " + currentArena.name;
  textSize(11);
  const iw = textWidth(info) + 20;
  drawPanel(width - iw - 6, 34, iw, 20);
  fill(acc);
  textAlign(LEFT, CENTER);
  text(info, width - iw + 4, 44.5);

  pop();
}

// ============================================================
// MENU  (arena / difficulty picker)
// ============================================================

function buildMenuTiles() {
  menuTiles = [];
  const cols = 2;
  const tileW = 190;
  const tileH = 74;
  const gapX = 20;
  const gapY = 16;
  const totalW = cols * tileW + gapX;
  const startX = (W - totalW) / 2;
  const startY = 180;

  for (let i = 0; i < ARENA_COUNT; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    menuTiles.push({
      index: i,
      x: startX + col * (tileW + gapX),
      y: startY + row * (tileH + gapY),
      w: tileW,
      h: tileH,
    });
  }
}

function drawMenu() {
  push();
  textAlign(CENTER, CENTER);

  // title
  fill("#eef2ff");
  textSize(38);
  textStyle(BOLD);
  text("CIRCUIT SIEGE", W / 2, 74);
  textStyle(NORMAL);

  fill(180, 190, 210);
  textSize(13);
  text("Pilot your core through reactor grids. Clear every bot to advance.", W / 2, 108);
  fill("#9db4d8");
  textSize(12);
  text("Move: WASD / Arrows      Fire: SPACE", W / 2, 132);

  fill("#6fe08a");
  textSize(13);
  text("Pick a starting arena — further right = tougher start", W / 2, 158);

  // arena tiles
  for (const t of menuTiles) {
    const a = ARENAS[t.index];
    const hovered =
      mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h;

    noStroke();
    fill(a.theme.bg);
    rect(t.x, t.y, t.w, t.h, 10);
    // accent frame
    stroke(hovered ? a.theme.accent : color(255, 255, 255, 40));
    strokeWeight(hovered ? 2.5 : 1.5);
    noFill();
    rect(t.x, t.y, t.w, t.h, 10);

    // mini wall preview
    push();
    const sx = t.x + 12;
    const sy = t.y + 12;
    const scale = 0.11;
    noStroke();
    fill(a.theme.wall);
    for (const wdef of a.walls) {
      rect(sx + wdef[0] * scale, sy + wdef[1] * scale, wdef[2] * scale, wdef[3] * scale, 1);
    }
    pop();

    // name + difficulty pips
    noStroke();
    fill(a.theme.accent);
    textAlign(LEFT, CENTER);
    textSize(13);
    textStyle(BOLD);
    text(a.name, t.x + 74, t.y + 26);
    textStyle(NORMAL);

    fill(200, 210, 225);
    textSize(10);
    text("start · level " + (t.index + 1), t.x + 74, t.y + 44);

    // difficulty pips (out of 6)
    const pips = t.index + 1;
    for (let p = 0; p < 6; p++) {
      fill(p < pips ? "#ff8f7d" : color(255, 255, 255, 30));
      ellipse(t.x + 78 + p * 12, t.y + 60, 7, 7);
    }
  }

  // best score footer
  fill(180, 190, 210);
  textAlign(CENTER, CENTER);
  textSize(12);
  text("Best score: " + bestScore, W / 2, H - 20);
  pop();
}

// ============================================================
// LEVEL-UP SCREEN  (choose an upgrade)
// ============================================================

function buildUpgradeTiles() {
  upgradeTiles = [];
  const n = offeredUpgrades.length;
  const cardW = 128;
  const cardH = 150;
  const gap = 18;
  const totalW = n * cardW + (n - 1) * gap;
  const startX = (W - totalW) / 2;
  const y = H / 2 - cardH / 2 + 10;
  for (let i = 0; i < n; i++) {
    upgradeTiles.push({ index: i, x: startX + i * (cardW + gap), y, w: cardW, h: cardH });
  }
}

function drawLevelUp() {
  push();
  fill(0, 0, 0, 170);
  rect(0, 0, W, H);

  textAlign(CENTER, CENTER);
  fill("#6fe08a");
  textSize(24);
  textStyle(BOLD);
  text("ARENA CLEARED", W / 2, 120);
  textStyle(NORMAL);

  fill(220);
  textSize(13);
  text("Choose an upgrade — click a card (or press 1 / 2 / 3)", W / 2, 152);

  for (let i = 0; i < upgradeTiles.length; i++) {
    const t = upgradeTiles[i];
    const u = offeredUpgrades[i];
    const hovered =
      mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h;

    noStroke();
    fill(18, 20, 28, 240);
    rect(t.x, t.y, t.w, t.h, 12);
    stroke(hovered ? u.color : color(255, 255, 255, 50));
    strokeWeight(hovered ? 3 : 1.5);
    noFill();
    rect(t.x, t.y, t.w, t.h, 12);

    // icon disc
    noStroke();
    fill(u.color);
    ellipse(t.x + t.w / 2, t.y + 42, 44, 44);
    fill(18, 20, 28);
    drawBoltIcon(t.x + t.w / 2, t.y + 42, 12, u.color);

    fill(u.color);
    textAlign(CENTER, CENTER);
    textSize(15);
    textStyle(BOLD);
    text(u.name, t.x + t.w / 2, t.y + 84);
    textStyle(NORMAL);

    fill(210);
    textSize(11);
    text(u.desc, t.x + t.w / 2, t.y + 108);

    fill(140, 150, 170);
    textSize(10);
    text("press " + (i + 1), t.x + t.w / 2, t.y + t.h - 16);
  }
  pop();
}

function chooseUpgrade(i) {
  if (i < 0 || i >= offeredUpgrades.length) return;
  offeredUpgrades[i].apply(player);
  level += 1;
  loadLevel(level);
  state = "playing";
}

// ============================================================
// GAME OVER
// ============================================================

function drawGameOver() {
  push();
  fill(0, 0, 0, 175);
  rect(0, 0, W, H);

  textAlign(CENTER, CENTER);
  fill("#ff5d5d");
  textSize(30);
  textStyle(BOLD);
  text("CORE DESTROYED", W / 2, H / 2 - 46);
  textStyle(NORMAL);

  fill(255);
  textSize(15);
  text("Reached Level " + (level + 1) + "  ·  Score " + score, W / 2, H / 2 - 8);

  fill("#ffe35a");
  textSize(13);
  text("Best: " + bestScore, W / 2, H / 2 + 18);

  fill("#9db4d8");
  textSize(13);
  text("Press R to return to the menu", W / 2, H / 2 + 54);
  pop();
}

// ============================================================
// INPUT
// ============================================================

function keyPressed() {
  if (state === "playing") {
    if (keyCode === 32 && player.canFire()) {
      bolts.push(player.charge());
      playFireSound();
    }
    return;
  }
  if (state === "menu") {
    // number keys 1-6 quick-start an arena
    if (key >= "1" && key <= String(ARENA_COUNT)) {
      startRun(parseInt(key, 10) - 1);
    } else if (keyCode === 32) {
      startRun(0); // SPACE = campaign from arena 1
    }
    return;
  }
  if (state === "levelup") {
    if (key === "1") chooseUpgrade(0);
    else if (key === "2") chooseUpgrade(1);
    else if (key === "3") chooseUpgrade(2);
    return;
  }
  if (state === "gameover") {
    if (key === "r" || key === "R") {
      state = "menu";
    }
  }
}

function mousePressed() {
  if (state === "menu") {
    for (const t of menuTiles) {
      if (mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
        startRun(t.index);
        return;
      }
    }
  } else if (state === "levelup") {
    for (const t of upgradeTiles) {
      if (mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
        chooseUpgrade(t.index);
        return;
      }
    }
  } else if (state === "gameover") {
    state = "menu";
  }
}
