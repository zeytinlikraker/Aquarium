import { TANK } from '../art/layout.js';
import { TANKS } from '../data/tanks.js';
import Lighting from '../objects/Lighting.js';
import Water from '../objects/Water.js';
import TankDecor from '../objects/TankDecor.js';
import Bubbles from '../objects/Bubbles.js';
import FishTank from '../objects/FishTank.js';
import HudButton from '../objects/HudButton.js';
import { openTankPicker } from '../ui/TankPicker.js';
import { buildTankPreviews } from '../ui/previews.js';

export default class AquariumScene extends Phaser.Scene {
  constructor() {
    super('AquariumScene');
  }

  create() {
    this.state = this.registry.get('state');
    this.overlay = this.registry.get('overlay');
    if (!this.registry.has('previews')) this.registry.set('previews', buildTankPreviews(this));

    const tank = TANKS[this.state.current];
    this.add.image(0, 0, 'room').setOrigin(0).setDepth(0);
    this.lighting = new Lighting(this);
    if (tank) {
      this.water = new Water(this, tank);
      this.decor = new TankDecor(this, tank);
      this.bubbles = new Bubbles(this, { x: tank.airstone.x, y: tank.airstone.y - 4, top: TANK.surfaceY });
      this.fishTank = new FishTank(this, this.state, tank.id);
    }
    this.add.image(0, 0, 'tank_front').setOrigin(0).setDepth(20);
    new HudButton(this, 'icon_tank', 162, 2, () => this.openPicker());

    const off = this.state.on('tank', () => {
      this.overlay.hide();
      this.scene.restart();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    if (!tank) this.openPicker();
  }

  openPicker() {
    openTankPicker({
      overlay: this.overlay,
      state: this.state,
      previews: this.registry.get('previews'),
      onPick: (id) => (id === this.state.current ? this.overlay.close() : this.state.chooseTank(id)),
    });
  }
}
