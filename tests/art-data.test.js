import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TANKS } from '../src/data/tanks.js';
import { TANK } from '../src/art/layout.js';
import { PLANT_TYPES } from '../src/art/plants.js';
import { rng } from '../src/art/random.js';

const SOLID = ['rock_big', 'rock_small', 'driftwood'];

test('every decor item is known and sits inside the tank', () => {
  for (const tank of Object.values(TANKS)) {
    for (const item of tank.decor) {
      assert.ok(PLANT_TYPES.includes(item.type) || SOLID.includes(item.type), item.type);
      assert.ok(['back', 'mid', 'front'].includes(item.layer));
      assert.ok(item.x > TANK.water.x && item.x < TANK.water.x + TANK.water.w);
      assert.ok(item.y >= TANK.sandTop && item.y <= TANK.water.y + TANK.water.h);
    }
  }
});

test('rng is deterministic per seed', () => {
  const a = rng(5);
  const b = rng(5);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
});

import { SPECIES_IDS } from '../src/data/species.js';
import { FISH_ART } from '../src/art/fishArt.js';

test('every species has art with the required parts', () => {
  for (const id of SPECIES_IDS) {
    const art = FISH_ART[id];
    assert.ok(art, id);
    assert.ok(art.body.l > 0 && art.body.h > 0 && art.tail.l > 0 && art.tail.h > 0, id);
    assert.ok(art.colors.back && art.colors.base && art.colors.belly && art.colors.outline, id);
    assert.ok(art.eye.size === 1 || art.eye.size === 2, id);
  }
});

import { TANK_IDS } from '../src/data/tanks.js';
import { SPECIES, TANK_CAPACITY } from '../src/data/species.js';

test('every tank type is fully described', () => {
  assert.deepEqual(TANK_IDS, ['freshwater', 'reef', 'cold', 'night']);
  const hex = /^#[0-9a-f]{6}$/i;
  for (const id of TANK_IDS) {
    const tank = TANKS[id];
    assert.equal(tank.id, id);
    for (const c of [tank.water.top, tank.water.bottom, tank.sand.light, tank.sand.mid, tank.sand.dark]) assert.match(c, hex);
    assert.ok(tank.rays.alpha > 0 && tank.rays.alpha < 0.3);
    assert.match(tank.rays.color, /^\d+, \d+, \d+$/);
    let used = 0;
    for (const species of tank.starters) {
      assert.ok(SPECIES[species].tanks.includes(id), `${species} fits ${id}`);
      used += SPECIES[species].capacity;
    }
    assert.ok(used <= TANK_CAPACITY);
    for (const f of tank.previewFish) assert.ok(SPECIES[f.species]);
  }
});

test('species only reference real tank types', () => {
  for (const spec of Object.values(SPECIES)) for (const id of spec.tanks) assert.ok(TANKS[id], id);
});
