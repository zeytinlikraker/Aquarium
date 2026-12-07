import { test } from 'node:test';
import assert from 'node:assert/strict';
import Settings, { cleanSettings, DEFAULTS, SETTINGS_KEY } from '../src/core/Settings.js';
import { resolvePeriod } from '../src/systems/daytime.js';

const fakeStorage = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
};

test('settings start with defaults and clean up bad input', () => {
  assert.deepEqual(new Settings(null).values, DEFAULTS);
  assert.deepEqual(cleanSettings({ volume: 5, dim: -2, time: 'dusk' }), { volume: 1, dim: 0, time: 'auto' });
  assert.deepEqual(cleanSettings('nope'), DEFAULTS);
  assert.deepEqual(new Settings(fakeStorage({ [SETTINGS_KEY]: '{broken' })).values, DEFAULTS);
});

test('changing a setting saves it, notifies once, and ignores no-ops and unknown keys', () => {
  const storage = fakeStorage();
  const settings = new Settings(storage);
  const seen = [];
  const off = settings.on((e) => seen.push(e));
  assert.ok(settings.set('dim', 0.4));
  assert.ok(!settings.set('dim', 0.4));
  assert.ok(!settings.set('colour', 'red'));
  assert.ok(settings.set('time', 'night'));
  assert.ok(!settings.set('time', 'dusk'));
  assert.deepEqual(seen, [{ key: 'dim', value: 0.4 }, { key: 'time', value: 'night' }]);
  assert.deepEqual(new Settings(storage).values, { volume: 0.6, dim: 0.4, time: 'night' });
  off();
  settings.set('volume', 0.1);
  assert.equal(seen.length, 2);
});

test('a chosen scene time overrides the clock, auto follows it', () => {
  const noon = new Date(2026, 0, 1, 13, 0);
  assert.equal(resolvePeriod('auto', noon), 'day');
  assert.equal(resolvePeriod(undefined, noon), 'day');
  assert.equal(resolvePeriod('night', noon), 'night');
  assert.equal(resolvePeriod('evening', noon), 'evening');
});
