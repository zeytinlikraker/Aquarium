import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameState, { capacityUsed } from '../src/core/GameState.js';
import { TANK_CAPACITY } from '../src/data/species.js';

test('a new game has no tank until one is chosen', () => {
  const state = new GameState();
  assert.equal(state.current, null);
  assert.deepEqual(state.fishOf(), []);
});

test('choosing a tank creates its setup with starter fish and emits once', () => {
  const state = new GameState();
  const seen = [];
  state.on('tank', (e) => seen.push(e.id));
  assert.ok(state.chooseTank('freshwater'));
  assert.deepEqual(state.fishOf().map((f) => f.species), ['guppy', 'guppy']);
  assert.ok(!state.chooseTank('freshwater'));
  assert.ok(!state.chooseTank('atlantis'));
  assert.deepEqual(seen, ['freshwater']);
});

test('each tank keeps its own fish when switching back and forth', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  state.addFish('freshwater', 'betta');
  state.chooseTank('night');
  assert.deepEqual(state.fishOf().map((f) => f.species), ['neon_tetra', 'neon_tetra', 'neon_tetra']);
  state.chooseTank('freshwater');
  assert.deepEqual(state.fishOf().map((f) => f.species), ['guppy', 'guppy', 'betta']);
});

test('addFish assigns unique ids and emits an event', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  const seen = [];
  state.on('fish', (e) => seen.push(e));
  const a = state.addFish('freshwater', 'betta', 'juvenile');
  const b = state.addFish('freshwater', 'betta');
  assert.notEqual(a.id, b.id);
  assert.equal(seen.length, 2);
  assert.equal(seen[0].fish.stage, 'juvenile');
  assert.equal(state.addFish('freshwater', 'unicorn'), null);
  assert.equal(state.addFish('reef', 'betta'), null);
});

test('species only live in tanks they belong to', () => {
  const state = new GameState();
  state.chooseTank('reef');
  assert.equal(state.addFish('reef', 'guppy'), null);
  assert.ok(state.addFish('reef', 'guppy', 'adult', true));
});

test('capacity is enforced unless forced', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  while (state.addFish('freshwater', 'flowerhorn'));
  assert.ok(capacityUsed(state.fishOf()) <= TANK_CAPACITY);
  assert.equal(state.addFish('freshwater', 'guppy'), null);
  assert.ok(state.addFish('freshwater', 'guppy', 'adult', true));
});

test('listeners can be removed with the returned function', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  let calls = 0;
  const off = state.on('food', () => calls++);
  state.feed('freshwater', 70);
  off();
  state.feed('freshwater', 70);
  assert.equal(calls, 1);
  assert.equal(state.listeners.food.length, 0);
});

test('feed only works for tanks that have a setup', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.ok(state.feed('freshwater', 70));
  assert.ok(!state.feed('reef', 70));
});

test('snapshot round-trips through a new state', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  state.addFish('freshwater', 'angelfish');
  const copy = new GameState(JSON.parse(JSON.stringify(state.snapshot())));
  assert.equal(copy.current, 'freshwater');
  assert.deepEqual(copy.fishOf(), state.fishOf());
  assert.equal(copy.addFish('freshwater', 'betta').id, state.fishOf().at(-1).id + 1);
});
