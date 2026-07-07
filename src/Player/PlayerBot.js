// The player's combat core. Stats (speed, fire rate, max health, bolt
// speed) are upgradeable between levels via the level-up system.
class PlayerBot {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 20;
    this.cells = 0; // energy cells collected
    this.maxHealth = 30;
    this.health = this.maxHealth;
    this.speed = 2;
    this.direction = 1;
    this.hitFlash = 0;
    this.fireCooldown = 0;
    this.fireCooldownMax = 10; // lower = faster
    this.boltSpeed = 6;
  }

  show() {
    push();
    translate(this.x + this.w / 2, this.y + this.h / 2);

    // shadow
    noStroke();
    fill(0, 0, 0, 60);
    ellipse(1, 3, this.w * 0.9, this.h * 0.5);

    // side rails
    fill(35, 38, 45);
    rect(-this.w / 2 - 1, -this.h / 2, 3, this.h, 2);
    rect(this.w / 2 - 2, -this.h / 2, 3, this.h, 2);

    // body (flashes when hit)
    fill(this.hitFlash > 0 ? color(255, 90, 90) : color("#3b7dd8"));
    stroke(20, 30, 50);
    strokeWeight(1);
    rect(-this.w / 2, -this.h / 2, this.w, this.h, 3);

    // body highlight
    noStroke();
    fill(255, 255, 255, 35);
    rect(-this.w / 2 + 2, -this.h / 2 + 2, this.w - 4, 4, 2);

    // turret hub
    fill("#233350");
    ellipse(0, 0, 11, 11);
    fill("#4d8ee0");
    ellipse(0, 0, 7, 7);

    // barrel
    fill("#233350");
    this._barrel();

    pop();

    if (this.hitFlash > 0) this.hitFlash--;
  }

  _barrel() {
    if (this.direction === 1) rect(-2, -this.h / 2 - 8, 4, 10);
    else if (this.direction === 2) rect(-2, this.h / 2 - 2, 4, 10);
    else if (this.direction === 3) rect(-this.w / 2 - 8, -2, 10, 4);
    else if (this.direction === 4) rect(this.w / 2 - 2, -2, 10, 4);
  }

  move() {
    if (keyIsPressed) {
      if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
        this.direction = 1;
        this.y -= this.speed;
      } else if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
        this.direction = 2;
        this.y += this.speed;
      } else if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
        this.direction = 3;
        this.x -= this.speed;
      } else if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
        this.direction = 4;
        this.x += this.speed;
      }
    }
    if (this.fireCooldown > 0) this.fireCooldown--;
  }

  stayInCanvas() {
    this.x = clamp(this.x, 0, width - this.w);
    this.y = clamp(this.y, 0, height - this.h);
  }

  takeDamage(amount) {
    this.health = clamp(this.health - amount, 0, this.maxHealth);
    this.hitFlash = 8;
  }

  heal(amount) {
    this.health = clamp(this.health + amount, 0, this.maxHealth);
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  charge() {
    this.fireCooldown = this.fireCooldownMax;
    return new Bolt(this.x, this.y, this.direction, "#4dff9e", this.boltSpeed);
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
