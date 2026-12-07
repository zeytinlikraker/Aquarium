import { buildRoomTextures } from '../art/room.js';
import { buildWaterTextures } from '../art/water.js';
import { buildPlantTextures } from '../art/plants.js';
import { buildRockTextures } from '../art/rocks.js';
import { buildBubbleTextures, buildFlakeTextures } from '../art/bubbles.js';
import { buildFishTextures } from '../art/fish.js';
import { buildIconTextures } from '../art/icons.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    buildRoomTextures(this);
    buildWaterTextures(this);
    buildPlantTextures(this);
    buildRockTextures(this);
    buildBubbleTextures(this);
    buildFlakeTextures(this);
    buildFishTextures(this);
    buildIconTextures(this);
    this.scene.start('AquariumScene');
  }
}
