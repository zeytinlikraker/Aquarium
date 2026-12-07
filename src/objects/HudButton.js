import { PX } from '../art/pixel.js';

export default class HudButton {
  constructor(scene, key, x, y, onClick) {
    this.image = scene.add
      .image(x * PX, y * PX, key)
      .setOrigin(0)
      .setDepth(30)
      .setAlpha(0.7)
      .setInteractive({ useHandCursor: true });
    this.active = false;
    this.image.on('pointerover', () => this.image.setAlpha(1));
    this.image.on('pointerout', () => this.image.setAlpha(this.active ? 1 : 0.7));
    this.image.on('pointerdown', onClick);
  }

  setActive(active) {
    this.active = active;
    this.image.setAlpha(active ? 1 : 0.7);
    if (active) this.image.setTint(0xffe9a0);
    else this.image.clearTint();
  }
}
