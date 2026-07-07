// A floating energy cell the player collects to heal and score.
class EnergyCell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 20;
    this.h = 20;
    this.bob = random(TWO_PI); // phase offset so cells don't pulse in sync
  }

  show() {
    this.bob += 0.06;
    const float = sin(this.bob) * 2;
    const pulse = 0.85 + sin(this.bob * 1.4) * 0.15;

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2 + float;

    push();
    translate(cx, cy);

    // soft glow halo
    noStroke();
    fill(255, 224, 90, 60 * pulse);
    ellipse(0, 0, this.w * 1.3 * pulse, this.h * 1.3 * pulse);

    // cell body
    fill("#2e7d46");
    stroke("#1c4f2c");
    strokeWeight(1.5);
    rect(-6, -8, 12, 16, 3);

    // cell tip
    noStroke();
    fill("#1c4f2c");
    rect(-3, -10.5, 6, 3, 1);

    // charge icon on top
    drawBoltIcon(0, 0, 5.5, "#ffe35a");

    pop();
  }
}
