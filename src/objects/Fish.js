import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { fishKey } from '../art/fish.js';
import { SPECIES } from '../data/species.js';
import { createSwimmer, stepSwimmer } from '../systems/swim.js';

const CYCLE = [0, 1, 2, 1];
const FLOOR = TANK.sandTop + 5;

export default class Fish {
  constructor(scene, record, rand = Math.random) {
    this.record = record;
    this.spec = SPECIES[record.species];
    this.rand = rand;
    this.egg = record.stage === 'egg';

    if (this.egg) {
      this.image = scene.add.image(0, 0, 'egg').setOrigin(0.5, 1).setDepth(7);
      const x = TANK.water.x + 12 + rand() * (TANK.water.w - 24);
      this.image.setPosition(Math.round(x) * PX, (TANK.sandTop + 4 + Math.round(rand() * 6)) * PX);
      return;
    }

    this.image = scene.add.image(0, 0, fishKey(record.species, record.stage, 0)).setDepth(10);
    const halfW = this.image.width / PX / 2;
    const halfH = this.image.height / PX / 2;
    this.bounds = {
      xMin: TANK.water.x + halfW + 1,
      xMax: TANK.water.x + TANK.water.w - halfW - 1,
      yMin: TANK.surfaceY + 4 + halfH,
      yMax: FLOOR - halfH,
    };
    this.swimmer = createSwimmer(this.bounds, this.spec.zone, rand);
    this.clock = rand() * 1000;
    this.frame = -1;
    this.place();
  }

  place() {
    const s = this.swimmer;
    const bob = Math.sin(s.bob) * 0.8 * (Math.hypot(s.vx, s.vy) < 3 ? 1 : 0.3);
    this.image.setPosition(Math.round(s.x) * PX, Math.round(s.y + bob) * PX);
    this.image.setFlipX(s.facing < 0);
  }

  update(delta, { leader, food, look }) {
    if (this.egg) return;
    const s = this.swimmer;
    stepSwimmer(s, delta / 1000, {
      bounds: this.bounds,
      speed: this.spec.speed * look.speed,
      zone: this.spec.zone,
      rand: this.rand,
      leader: leader?.swimmer ?? null,
      food,
    });
    this.clock += delta;
    const moving = Math.hypot(s.vx, s.vy) > 3;
    const frame = CYCLE[Math.floor(this.clock / (moving ? 130 : 320)) % CYCLE.length];
    if (frame !== this.frame) {
      this.frame = frame;
      this.image.setTexture(fishKey(this.record.species, this.record.stage, frame));
    }
    this.image.setAlpha(look.alpha);
    this.place();
  }

  destroy() {
    this.image.destroy();
  }

  get x() {
    return this.swimmer.x;
  }

  get y() {
    return this.swimmer.y;
  }
}
