import { TANKS } from '../data/tanks.js';
import { fishKey } from '../art/fish.js';

const W = 164;
const H = 110;
const SAND = 18;

export function buildTankPreviews(scene) {
  const image = (key) => scene.textures.get(key).getSourceImage();
  const previews = {};
  for (const tank of Object.values(TANKS)) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const water = image(`water_${tank.id}`);
    ctx.drawImage(water, 0, 64, water.width, water.height - 64, 0, 0, W, H);
    for (const f of tank.previewFish) {
      const img = image(fishKey(f.species, 'adult', 1));
      ctx.drawImage(img, f.x, f.y, img.width / 2, img.height / 2);
    }
    const sand = image(`sand_${tank.id}`);
    ctx.drawImage(sand, 0, 0, sand.width, sand.height, 0, H - SAND, W, SAND);
    for (const d of tank.preview) {
      const img = image(d.key);
      ctx.drawImage(img, d.x, H - SAND + 6 - img.height / 2, img.width / 2, img.height / 2);
    }
    previews[tank.id] = canvas.toDataURL();
  }
  return previews;
}
