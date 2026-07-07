// A hostile sentry bot. Three archetypes give distinct behaviour:
//   rover  — wanders, changes direction at walls (classic behaviour)
//   hunter — actively drives toward the player
//   sentry — moves little, but tracks and fires quickly on line of sight
class EnemyBot {
  constructor(x, y, config, archetype) {
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 20;
    this.bodyColor = "#c0433a";
    this.maxHealth = config.enemyHealth;
    this.health = this.maxHealth;
    this.speed = config.enemySpeed;
    this.direction = random([1, 2, 3, 4]);
    this.hitFlash = 0;

    this.archetype = archetype; // "rover" | "hunter" | "sentry"
    this.boltSpeed = config.boltSpeed;
    this.fireInterval = archetype === "sentry"
      ? Math.floor(config.fireInterval * 0.7)
      : config.fireInterval;
    // stagger initial timers so a group doesn't fire in one volley
    this.fireTimer = Math.floor(random(0, this.fireInterval));
    this.repathTimer = Math.floor(random(0, 40));
    this.bounceTimer = 0; // frames left committed to a post-wall heading
  }

  show() {
    push();
    translate(this.x + this.w / 2, this.y + this.h / 2);

    // shadow
    noStroke();
    fill(0, 0, 0, 60);
    ellipse(1, 3, this.w * 0.9, this.h * 0.5);

    // side rails
    fill(35, 20, 20);
    rect(-this.w / 2 - 1, -this.h / 2, 3, this.h, 2);
    rect(this.w / 2 - 2, -this.h / 2, 3, this.h, 2);

    // body
    fill(this.hitFlash > 0 ? color(255) : color(this.bodyColor));
    stroke(60, 15, 15);
    strokeWeight(1);
    rect(-this.w / 2, -this.h / 2, this.w, this.h, 3);

    noStroke();
    fill(255, 255, 255, 30);
    rect(-this.w / 2 + 2, -this.h / 2 + 2, this.w - 4, 4, 2);

    // turret hub — tinted by archetype so types are readable at a glance
    const hub = this.archetype === "hunter"
      ? "#e08a3a"
      : this.archetype === "sentry"
      ? "#c44de0"
      : "#e0614d";
    fill("#4a1414");
    ellipse(0, 0, 11, 11);
    fill(hub);
    ellipse(0, 0, 7, 7);

    // barrel
    fill("#4a1414");
    if (this.direction === 1) rect(-2, -this.h / 2 - 8, 4, 10);
    else if (this.direction === 2) rect(-2, this.h / 2 - 2, 4, 10);
    else if (this.direction === 3) rect(-this.w / 2 - 8, -2, 10, 4);
    else if (this.direction === 4) rect(this.w / 2 - 2, -2, 10, 4);

    pop();

    // floating health bar
    drawHealthBar(this.x - 2, this.y - 9, this.w + 4, 5, this.health / this.maxHealth);

    if (this.hitFlash > 0) this.hitFlash--;
  }

  // True if there is a clear line of sight to the target (no wall between).
  spots(target, walls) {
    const vx = this.x + 10;
    const vy = this.y + 10;

    const blocked = walls.some((m) =>
      collideLineRect(vx, vy, target.x + 10, target.y + 10, m.x, m.y, m.w, m.h)
    );
    if (blocked) return false;

    // roughly axis-aligned with the target -> can shoot down a lane
    return (
      (vx >= target.x && vx <= target.x + 20) ||
      (vy >= target.y && vy <= target.y + 20)
    );
  }

  // Decides movement/aiming for this frame. Returns a Bolt if it fires.
  think(target, walls) {
    if (this.fireTimer > 0) this.fireTimer--;
    if (this.repathTimer > 0) this.repathTimer--;
    if (this.bounceTimer > 0) this.bounceTimer--;

    const seesTarget = this.spots(target, walls);
    const bouncing = this.bounceTimer > 0; // recently hit a wall

    const moveSpeed =
      this.archetype === "sentry" ? this.speed * 0.4 : this.speed;

    if (bouncing) {
      // Commit to the post-wall heading for a few frames so we clear it.
      this._step(moveSpeed);
    } else if (this.archetype === "hunter") {
      this._chase(target);
      this._step(moveSpeed);
    } else {
      // rover & sentry: aim when the player is in sight, else wander
      if (seesTarget) this._faceTarget(target);
      else if (this.repathTimer <= 0) {
        this.direction = random([1, 2, 3, 4]);
        this.repathTimer = this.archetype === "sentry" ? 60 : 45;
      }
      this._step(moveSpeed);
    }

    // Fire on line of sight when the cooldown allows.
    if (seesTarget && this.fireTimer <= 0) {
      this.fireTimer = this.fireInterval;
      return new Bolt(this.x, this.y, this.direction, "#ff6b57", this.boltSpeed);
    }
    return null;
  }

  _faceTarget(t) {
    // face along whichever axis is more aligned
    const dx = t.x - this.x;
    const dy = t.y - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.direction = dx > 0 ? 4 : 3;
    else this.direction = dy > 0 ? 2 : 1;
  }

  _chase(t) {
    const dx = t.x - this.x;
    const dy = t.y - this.y;
    // move along the axis with the greater distance to close in
    if (Math.abs(dx) > Math.abs(dy)) this.direction = dx > 0 ? 4 : 3;
    else this.direction = dy > 0 ? 2 : 1;
  }

  _step(spd) {
    if (this.direction === 1) this.y -= spd;
    else if (this.direction === 2) this.y += spd;
    else if (this.direction === 3) this.x -= spd;
    else if (this.direction === 4) this.x += spd;
  }

  // Called after a wall resolve reverted our move: pick a perpendicular
  // heading and commit to it briefly so we don't grind against the wall.
  onBlocked() {
    this.direction =
      this.direction === 1 || this.direction === 2
        ? random([3, 4])
        : random([1, 2]);
    this.bounceTimer = 14;
  }

  stayInCanvas() {
    if (this.x + this.w > width) {
      this.x = width - this.w;
      this.direction = random([1, 2]);
    }
    if (this.x < 0) {
      this.x = 0;
      this.direction = random([1, 2]);
    }
    if (this.y + this.h > height) {
      this.y = height - this.h;
      this.direction = random([3, 4]);
    }
    if (this.y < 0) {
      this.y = 0;
      this.direction = random([3, 4]);
    }
  }

  takeDamage(amount) {
    this.health = clamp(this.health - amount, 0, this.maxHealth);
    this.hitFlash = 8;
  }

  collides(obj) {
    return collideRectRect(
      this.x,
      this.y,
      this.w,
      this.h,
      obj.x,
      obj.y,
      obj.w,
      obj.h
    );
  }
}
