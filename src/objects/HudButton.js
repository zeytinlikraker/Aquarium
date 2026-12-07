import { PX } from '../art/pixel.js';

export default class HudButton {
  constructor(scene, key, x, y, onClick) {
    this.image = scene.add
      .image(x * PX, y * PX, key)
      .setOrigin(0)
      .setDepth(30)
      .setAlpha(0.7)
      .setInteractive({ useHandCursor: true });
    this.image.on('pointerover', () => this.image.setAlpha(1));
    this.image.on('pointerout', () => this.image.setAlpha(0.7));
    this.image.on('pointerdown', onClick);
  }
}
