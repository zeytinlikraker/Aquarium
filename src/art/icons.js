import { makeTexture, drawMap } from './pixel.js';

export function buildIconTextures(scene) {
  const c = { k: '#2b3139', w: '#9fd0da', b: '#2b6f7e', l: '#cfeaf0', s: '#d9c28f', o: '#e8913c' };
  makeTexture(scene, 'icon_tank', 12, 10, (p) =>
    drawMap(p, [
      'kkkkkkkkkkkk',
      'wbbbbbbbbbbw',
      'wblbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wbbbooobbbbw',
      'wbbbbboobbbw',
      'wbbbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wssssssssssw',
      'wwwwwwwwwwww',
    ], c));
}
