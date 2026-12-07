import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameState from '../src/core/GameState.js';
import SaveManager, { parseSave, SAVE_KEY, BACKUP_KEY } from '../src/core/SaveManager.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
}

test('a saved game loads back the same', () => {
  const storage = fakeStorage();
  const manager = new SaveManager(storage);
  const state = new GameState();
  state.chooseTank('night');
  state.addFish('night', 'betta');
  assert.ok(manager.save(state));
  const loaded = new GameState(manager.load());
  assert.equal(loaded.current, 'night');
  assert.deepEqual(loaded.fishOf(), state.fishOf());
});

test('no save means a fresh start', () => {
  assert.equal(new SaveManager(fakeStorage()).load(), null);
  assert.equal(new SaveManager(null).load(), null);
});

test('a broken save is copied to the backup key and the game starts fresh', () => {
  const storage = fakeStorage({ [SAVE_KEY]: '{not json' });
  assert.equal(new SaveManager(storage).load(), null);
  assert.equal(storage.data[BACKUP_KEY], '{not json');
});

test('a save from a newer version is rejected and backed up', () => {
  const raw = JSON.stringify({ version: 99, tank: 'night', setups: {} });
  const storage = fakeStorage({ [SAVE_KEY]: raw });
  assert.equal(new SaveManager(storage).load(), null);
  assert.equal(storage.data[BACKUP_KEY], raw);
});

test('unknown fields, tanks, species and stages are dropped', () => {
  const save = parseSave(JSON.stringify({
    version: 1,
    tank: 'freshwater',
    coins: 999,
    setups: {
      freshwater: {
        extra: true,
        fish: [
          { id: 1, species: 'guppy', stage: 'adult', hat: 'red' },
          { id: 2, species: 'dragon', stage: 'adult' },
          { id: 3, species: 'guppy', stage: 'ancient' },
          { id: 1, species: 'betta', stage: 'adult' },
          { id: 4, species: 'clown', stage: 'adult' },
        ],
      },
      atlantis: { fish: [] },
    },
  }));
  assert.deepEqual(save, { version: 1, tank: 'freshwater', setups: { freshwater: { fish: [{ id: 1, species: 'guppy', stage: 'adult' }] } } });
});

test('an unknown current tank becomes none, and overfull tanks are trimmed', () => {
  const fish = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, species: 'flowerhorn', stage: 'adult' }));
  const save = parseSave(JSON.stringify({ version: 1, tank: 'moon', setups: { freshwater: { fish } } }));
  assert.equal(save.tank, null);
  assert.equal(save.setups.freshwater.fish.length, 6);
});

test('saving survives a storage that throws', () => {
  const broken = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.equal(new SaveManager(broken).save(state), false);
});
