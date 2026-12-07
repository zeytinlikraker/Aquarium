import { TANK } from '../art/layout.js';
import { PX } from '../art/pixel.js';
import { TANKS } from '../data/tanks.js';
import Lighting from '../objects/Lighting.js';
import Water from '../objects/Water.js';
import TankDecor from '../objects/TankDecor.js';
import Bubbles from '../objects/Bubbles.js';
import FishTank from '../objects/FishTank.js';
import HudButton from '../objects/HudButton.js';
import SlotMarkers from '../objects/SlotMarkers.js';
import { openDecorPicker } from '../ui/DecorPicker.js';
import { openFishPanel } from '../ui/FishPanel.js';
import { t } from '../i18n/index.js';
import { openTankPicker } from '../ui/TankPicker.js';
import { buildTankPreviews, buildDecorPreviews, buildFishPreviews } from '../ui/previews.js';

export default class AquariumScene extends Phaser.Scene {
  constructor() {
    super('AquariumScene');
  }

  create() {
    this.state = this.registry.get('state');
    this.overlay = this.registry.get('overlay');
    if (!this.registry.has('previews')) {
      this.registry.set('previews', buildTankPreviews(this));
      this.registry.set('decorPreviews', buildDecorPreviews(this));
      this.registry.set('fishPreviews', buildFishPreviews(this));
    }
    this.editing = false;

    const tank = TANKS[this.state.current];
    this.add.image(0, 0, 'room').setOrigin(0).setDepth(0);
    this.lighting = new Lighting(this);
    if (tank) {
      this.water = new Water(this, tank);
      this.decor = new TankDecor(this, this.state, tank.id);
      this.bubbles = new Bubbles(this, { source: () => this.decor.airSource(), top: TANK.surfaceY });
      this.fishTank = new FishTank(this, this.state, tank.id);
      this.markers = new SlotMarkers(this, (i) => this.openSlotPicker(i, tank.id));
      this.decorButton = new HudButton(this, 'icon_decor', 148, 2, () => this.toggleEditing());
      new HudButton(this, 'icon_fish', 134, 2, () => this.openFishPanel(tank.id));
      this.hint = this.add
        .text(6 * PX, 3 * PX, t('ui.editHint'), { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '10px', color: '#9bbcc4' })
        .setDepth(30)
        .setVisible(false);
      this.updateHint();
    }
    this.add.image(0, 0, 'tank_front').setOrigin(0).setDepth(20);
    new HudButton(this, 'icon_tank', 162, 2, () => this.openPicker());

    const offs = [
      this.state.on('tank', () => {
        this.overlay.hide();
        this.scene.restart();
      }),
      this.state.on('fish', () => this.updateHint()),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
    if (!tank) this.openPicker();
  }

  toggleEditing() {
    this.editing = !this.editing;
    this.markers.setVisible(this.editing);
    this.decorButton.setActive(this.editing);
    this.updateHint();
  }

  updateHint() {
    if (!this.hint) return;
    const empty = this.state.fishOf().length === 0;
    this.hint.setText(t(this.editing ? 'ui.editHint' : 'ui.noFish'));
    this.hint.setVisible(this.editing || empty);
  }

  openFishPanel(tankId) {
    openFishPanel({ overlay: this.overlay, state: this.state, tankId, previews: this.registry.get('fishPreviews') });
  }

  openSlotPicker(slot, tankId) {
    openDecorPicker({
      overlay: this.overlay,
      state: this.state,
      tankId,
      slot,
      previews: this.registry.get('decorPreviews'),
      onPick: (id) => {
        this.state.setDecor(tankId, slot, id);
        this.overlay.close();
      },
    });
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
