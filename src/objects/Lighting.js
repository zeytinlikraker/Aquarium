import { PX, ART_WIDTH, ART_HEIGHT } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { LIGHTING } from '../data/lighting.js';
import { currentPeriod } from '../systems/daytime.js';

const CHECK_MS = 20000;
const FADE_MS = 1500;

export default class Lighting {
  constructor(scene) {
    this.scene = scene;
    const w = TANK.water;
    this.room = scene.add.rectangle(0, 0, ART_WIDTH * PX, ART_HEIGHT * PX, 0x000000, 0).setOrigin(0).setDepth(1);
    this.water = scene.add
      .rectangle(w.x * PX, w.y * PX, w.w * PX, w.h * PX, 0x000000, 0)
      .setOrigin(0)
      .setDepth(14);
    this.period = null;
    this.apply(false);
    scene.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.apply(true) });
  }

  apply(animate) {
    const period = currentPeriod();
    if (period === this.period) return;
    this.period = period;
    const look = LIGHTING[period];
    for (const [layer, target] of [[this.room, look.room], [this.water, look.water]]) {
      layer.setFillStyle(target.color, layer.fillAlpha);
      if (animate) {
        this.scene.tweens.add({ targets: layer, fillAlpha: target.alpha, duration: FADE_MS });
      } else {
        layer.setFillStyle(target.color, target.alpha);
      }
    }
  }
}
