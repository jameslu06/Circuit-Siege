// ============================================================
// Circuit Siege — shared helper functions
// (Collision + drawing helpers derived from the original
//  p5.js codebase; extended with spawn/geometry utilities.)
// ============================================================

// Basic AABB collision test between any two objects exposing x, y, w, h.
function collisionChecker(a, b) {
  return !!collideRectRect(a.x, a.y, a.w, a.h, b.x, b.y, b.w, b.h);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Distance between the centres of two x/y/w/h boxes.
function centreDist(a, b) {
  const dx = a.x + a.w / 2 - (b.x + b.w / 2);
  const dy = a.y + a.h / 2 - (b.y + b.h / 2);
  return Math.sqrt(dx * dx + dy * dy);
}

// Smoothly interpolates red -> amber -> green as ratio goes 0 -> 1.
function healthColor(ratio) {
  ratio = clamp(ratio, 0, 1);
  if (ratio > 0.5) {
    const t = (ratio - 0.5) * 2;
    return lerpColor(color("#f4c531"), color("#3ddc73"), t);
  }
  const t = ratio * 2;
  return lerpColor(color("#e6473f"), color("#f4c531"), t);
}

// Pill-shaped health bar with casing, gloss and reactive fill colour.
function drawHealthBar(x, y, w, h, ratio, opts = {}) {
  ratio = clamp(ratio, 0, 1);
  const r = h / 2;

  push();
  noStroke();

  fill(0, 0, 0, 60);
  rect(x + 1, y + 1.5, w, h, r); // shadow

  fill(20, 20, 26, 230);
  rect(x, y, w, h, r); // casing

  fill(0, 0, 0, 90);
  rect(x + 1.5, y + 1.5, w - 3, h - 3, r); // inset track

  const fillW = (w - 3) * ratio;
  if (fillW > 0.5) {
    const c = opts.color || healthColor(ratio);
    fill(c);
    rect(x + 1.5, y + 1.5, fillW, h - 3, r);

    fill(255, 255, 255, 55); // gloss
    rect(x + 1.5, y + 1.5, fillW, (h - 3) * 0.45, r * 0.7);
  }

  noFill();
  stroke(255, 255, 255, 40);
  strokeWeight(1);
  rect(x, y, w, h, r);
  pop();
}

// Small heart icon — label for the health bar.
function drawHeartIcon(cx, cy, s, col = "#ff5d73") {
  push();
  noStroke();
  fill(col);
  beginShape();
  vertex(cx, cy + s * 0.32);
  bezierVertex(cx - s, cy - s * 0.6, cx - s * 0.5, cy - s * 1.3, cx, cy - s * 0.55);
  bezierVertex(cx + s * 0.5, cy - s * 1.3, cx + s, cy - s * 0.6, cx, cy + s * 0.32);
  endShape(CLOSE);
  pop();
}

// Lightning bolt icon — label for the energy-cell counter.
function drawBoltIcon(cx, cy, s, col = "#ffd541") {
  push();
  noStroke();
  fill(col);
  beginShape();
  vertex(cx - s * 0.15, cy - s);
  vertex(cx + s * 0.55, cy - s * 0.1);
  vertex(cx + s * 0.05, cy - s * 0.1);
  vertex(cx + s * 0.35, cy + s);
  vertex(cx - s * 0.55, cy + s * 0.05);
  vertex(cx - s * 0.05, cy + s * 0.05);
  endShape(CLOSE);
  pop();
}

// Small star icon — label for the score readout.
function drawStarIcon(cx, cy, s, col = "#ffe35a") {
  push();
  noStroke();
  fill(col);
  beginShape();
  for (let i = 0; i < 10; i++) {
    const ang = (PI / 5) * i - HALF_PI;
    const rad = i % 2 === 0 ? s : s * 0.45;
    vertex(cx + cos(ang) * rad, cy + sin(ang) * rad);
  }
  endShape(CLOSE);
  pop();
}

// Rounded panel used behind HUD elements.
function drawPanel(x, y, w, h, alpha = 150) {
  push();
  noStroke();
  fill(15, 17, 22, alpha);
  rect(x, y, w, h, 8);
  stroke(255, 255, 255, 25);
  strokeWeight(1);
  noFill();
  rect(x, y, w, h, 8);
  pop();
}

// Resolve a collision against wall list by reverting whichever axis
// is causing the overlap (prevents wall jitter/tunnelling).
function resolveWallCollision(entity, walls, prevX, prevY) {
  const stuck = () => walls.some((w) => entity.collides(w));
  if (!stuck()) return;

  const tryX = entity.x;
  const tryY = entity.y;

  entity.y = prevY; // keep new X, revert Y
  if (!stuck()) return;

  entity.x = tryX;
  entity.y = tryY;
  entity.x = prevX; // keep new Y, revert X
  if (!stuck()) return;

  entity.x = prevX; // revert both
  entity.y = prevY;
}

// Find an open spawn point (top-left of a size×size box) that does not
// overlap any wall and stays a minimum distance from everything in
// `avoid`. Falls back to a scan of the grid, then to the centre.
function findFreeSpawn(walls, size, avoid = [], minDist = 60) {
  const probe = { x: 0, y: 0, w: size, h: size };
  const ok = (x, y) => {
    probe.x = x;
    probe.y = y;
    if (walls.some((w) => collisionChecker(probe, w))) return false;
    return avoid.every((a) => centreDist(probe, a) >= minDist);
  };

  for (let i = 0; i < 300; i++) {
    const x = Math.floor(random(10, width - size - 10));
    const y = Math.floor(random(10, height - size - 10));
    if (ok(x, y)) return { x, y };
  }
  // deterministic grid scan fallback
  for (let y = 10; y < height - size - 10; y += 20) {
    for (let x = 10; x < width - size - 10; x += 20) {
      if (ok(x, y)) return { x, y };
    }
  }
  return { x: (width - size) / 2, y: (height - size) / 2 };
}
