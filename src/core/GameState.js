import { SPECIES, TANK_CAPACITY } from '../data/species.js';
import { TANKS } from '../data/tanks.js';

export const VERSION = 1;

const nextIdOf = (fish) => fish.reduce((max, f) => Math.max(max, f.id), 0) + 1;

export function capacityUsed(fish) {
  return fish.reduce((sum, f) => sum + (SPECIES[f.species]?.capacity ?? 1), 0);
}

function createSetup(tankId) {
  const fish = TANKS[tankId].starters.map((species, i) => ({ id: i + 1, species, stage: 'adult' }));
  return { nextId: fish.length + 1, fish };
}

export default class GameState {
  constructor(save = null) {
    this.setups = {};
    for (const [id, setup] of Object.entries(save?.setups ?? {})) {
      this.setups[id] = { fish: setup.fish.map((f) => ({ ...f })), nextId: nextIdOf(setup.fish) };
    }
    this.current = save?.tank ?? null;
    if (this.current) this.setups[this.current] ??= createSetup(this.current);
    this.listeners = {};
  }

  on(event, listener) {
    (this.listeners[event] ??= []).push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    const list = this.listeners[event];
    const i = list?.indexOf(listener) ?? -1;
    if (i >= 0) list.splice(i, 1);
  }

  emit(event, payload) {
    [...(this.listeners[event] ?? [])].forEach((listener) => listener(payload));
  }

  chooseTank(id) {
    if (!TANKS[id] || id === this.current) return false;
    this.setups[id] ??= createSetup(id);
    this.current = id;
    this.emit('tank', { id });
    return true;
  }

  fishOf(tankId = this.current) {
    return this.setups[tankId]?.fish ?? [];
  }

  addFish(tankId, speciesId, stage = 'adult', force = false) {
    const setup = this.setups[tankId];
    const spec = SPECIES[speciesId];
    if (!setup || !spec) return null;
    if (!force) {
      if (!spec.tanks.includes(tankId)) return null;
      if (capacityUsed(setup.fish) + spec.capacity > TANK_CAPACITY) return null;
    }
    const fish = { id: setup.nextId++, species: speciesId, stage };
    setup.fish.push(fish);
    this.emit('fish', { action: 'added', tankId, fish });
    return fish;
  }

  feed(tankId, x) {
    if (!this.setups[tankId]) return false;
    this.emit('food', { tankId, x });
    return true;
  }

  snapshot() {
    const setups = {};
    for (const [id, setup] of Object.entries(this.setups)) {
      setups[id] = { fish: setup.fish.map(({ id: fishId, species, stage }) => ({ id: fishId, species, stage })) };
    }
    return { version: VERSION, tank: this.current, setups };
  }
}
