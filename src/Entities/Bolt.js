// A pulse bolt fired by a bot. Direction: 1 up, 2 down, 3 left, 4 right.
class Bolt {
  constructor(x, y, direction, col = "#4dff9e", speed = 5) {
    this.x = x + 7;
    this.y = y + 7;
    this.w = 5;
    this.h = 2;
    // Vertical bolts get a taller hitbox, horizontal ones a wider one,
    // so they read correctly whichever way they travel.
    if (direction === 1 || direction === 2) {
      this.w = 2;
      this.h = 5;
    }
    this.direction = direction;
    this.speed = speed;
    this.col = color(col);
    this.trail = [];
  }

  show() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 5) this.trail.shift();

    push();
    noStroke();
    for (let i = 0; i < this.trail.length; i++) {
      const a = map(i, 0, this.trail.length, 30, 150);
      fill(red(this.col), green(this.col), blue(this.col), a);
      rect(this.trail[i].x, this.trail[i].y, this.w, this.h, 1);
    }

    // glow
    fill(red(this.col), green(this.col), blue(this.col), 90);
    rect(this.x - 1.5, this.y - 1.5, this.w + 3, this.h + 3, 2);

    // core
    fill(this.col);
    rect(this.x, this.y, this.w, this.h, 1);
    pop();
  }

  move() {
    if (this.direction === 1) this.y -= this.speed;
    else if (this.direction === 2) this.y += this.speed;
    else if (this.direction === 3) this.x -= this.speed;
    else if (this.direction === 4) this.x += this.speed;
  }

  isOffscreen() {
    return this.x > width || this.x < 0 || this.y < 0 || this.y > height;
  }

  collides(obj) {
    return !!collideRectRect(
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
