import { SPECIES, TANK_CAPACITY } from '../data/species.js';
import { TANKS } from '../data/tanks.js';
import { DECOR, SLOT_COUNT } from '../data/decor.js';

export const VERSION = 2;

const nextIdOf = (fish) => fish.reduce((max, f) => Math.max(max, f.id), 0) + 1;

export function capacityUsed(fish) {
  return fish.reduce((sum, f) => sum + (SPECIES[f.species]?.capacity ?? 1), 0);
}

function createSetup(tankId) {
  return { nextId: 1, fish: [], decor: [...TANKS[tankId].defaultDecor] };
}

export default class GameState {
  constructor(save = null) {
    this.setups = {};
    for (const [id, setup] of Object.entries(save?.setups ?? {})) {
      this.setups[id] = {
        fish: setup.fish.map((f) => ({ ...f })),
        nextId: nextIdOf(setup.fish),
        decor: [...(setup.decor ?? TANKS[id].defaultDecor)],
      };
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

  decorOf(tankId = this.current) {
    return this.setups[tankId]?.decor ?? [];
  }

  setDecor(tankId, slot, itemId) {
    const setup = this.setups[tankId];
    if (!setup || !Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return false;
    if (itemId !== null) {
      const item = DECOR[itemId];
      if (!item || !item.tanks.includes(tankId)) return false;
      if (item.unique) setup.decor.forEach((id, i) => { if (id === itemId && i !== slot) setup.decor[i] = null; });
    }
    const before = setup.decor.join('|');
    setup.decor[slot] = itemId;
    if (setup.decor.join('|') === before) return false;
    this.emit('decor', { tankId, slot, item: itemId });
    return true;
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

  removeFish(tankId, speciesId) {
    const setup = this.setups[tankId];
    if (!setup) return null;
    const index = setup.fish.findLastIndex((f) => f.species === speciesId);
    if (index < 0) return null;
    const [fish] = setup.fish.splice(index, 1);
    this.emit('fish', { action: 'removed', tankId, fish });
    return fish;
  }

  countOf(speciesId, tankId = this.current) {
    return this.fishOf(tankId).filter((f) => f.species === speciesId).length;
  }

  feed(tankId, x) {
    if (!this.setups[tankId]) return false;
    this.emit('food', { tankId, x });
    return true;
  }

  snapshot() {
    const setups = {};
    for (const [id, setup] of Object.entries(this.setups)) {
      setups[id] = {
        fish: setup.fish.map(({ id: fishId, species, stage }) => ({ id: fishId, species, stage })),
        decor: [...setup.decor],
      };
    }
    return { version: VERSION, tank: this.current, setups };
  }
}
