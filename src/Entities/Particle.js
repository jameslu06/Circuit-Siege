// A tiny, cheap particle used for hit sparks and explosions. Kept
// deliberately lightweight (no per-frame allocations) so dozens on
// screen at once never cost noticeable performance.
class Particle {
  constructor(x, y, col) {
    this.x = x;
    this.y = y;
    this.vx = random(-2, 2);
    this.vy = random(-2, 2);
    this.life = 255;
    this.size = random(2, 4);
    this.col = col;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.94;
    this.vy *= 0.94;
    this.life -= 14;
  }

  show() {
    push();
    noStroke();
    fill(red(this.col), green(this.col), blue(this.col), this.life);
    rect(this.x, this.y, this.size, this.size);
    pop();
  }

  isDead() {
    return this.life <= 0;
  }
}

// Spawns a small burst of particles at (x, y) into arr.
function spawnBurst(arr, x, y, col, count = 8) {
  for (let i = 0; i < count; i++) arr.push(new Particle(x, y, col));
}
