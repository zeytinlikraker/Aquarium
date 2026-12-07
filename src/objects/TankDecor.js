import { PX } from '../art/pixel.js';
import { PLANT_FRAMES, PLANT_TYPES } from '../art/plants.js';
import { flipbook } from './flipbook.js';

const DEPTH = { back: 5, mid: 7, front: 12 };

export default class TankDecor {
  constructor(scene, tank) {
    for (const item of tank.decor) {
      const plant = PLANT_TYPES.includes(item.type);
      const key = plant ? `plant_${item.type}_0` : item.type;
      const image = scene.add.image(item.x * PX, item.y * PX, key).setOrigin(0.5, 1).setDepth(DEPTH[item.layer]);
      if (item.flip) image.setFlipX(true);
      if (plant) {
        const ms = Phaser.Math.Between(850, 1150);
        const frames = Array.from({ length: PLANT_FRAMES }, (_, i) => [`plant_${item.type}_${i}`, ms]);
        flipbook(scene, image, frames, Phaser.Math.Between(0, 1500));
      }
    }
    const stone = tank.airstone;
    scene.add.image(stone.x * PX, stone.y * PX, 'airstone').setOrigin(0.5, 1).setDepth(8);
  }
}
