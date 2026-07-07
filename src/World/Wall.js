// A single arena wall segment. Colour is themeable per arena so each
// map reads as a distinct place.
class Wall {
  constructor(x, y, w, h, theme) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.base = (theme && theme.wall) || "#3a4b6b";
    this.edge = (theme && theme.wallEdge) || "#1e2740";
  }

  show() {
    push();
    noStroke();

    // base
    fill(this.base);
    rect(this.x, this.y, this.w, this.h, 2);

    // top highlight bevel
    fill(255, 255, 255, 22);
    rect(this.x, this.y, this.w, Math.min(4, this.h), 2);

    // bottom shadow bevel
    fill(0, 0, 0, 55);
    rect(
      this.x,
      this.y + this.h - Math.min(4, this.h),
      this.w,
      Math.min(4, this.h),
      2
    );

    // faint circuit-trace texture
    stroke(this.edge);
    strokeWeight(1);
    const step = 16;
    for (let i = step; i < this.w; i += step) {
      line(this.x + i, this.y + 2, this.x + i, this.y + this.h - 2);
    }
    for (let j = step; j < this.h; j += step) {
      line(this.x + 2, this.y + j, this.x + this.w - 2, this.y + j);
    }
    pop();
  }
}
