import GameState from './GameState.js';
import SaveManager from './SaveManager.js';
import { TANKS } from '../data/tanks.js';
import { SPECIES, SPECIES_IDS, STAGES } from '../data/species.js';

export function safeStorage() {
  try {
    const storage = window.localStorage;
    storage.getItem('aquarium_probe');
    return storage;
  } catch {
    return null;
  }
}

export function createState(search, storage) {
  const params = new URLSearchParams(search);
  if (params.has('demo')) {
    const tank = TANKS[params.get('demo')] ? params.get('demo') : 'freshwater';
    const state = new GameState();
    state.chooseTank(tank);
    for (const id of SPECIES_IDS) {
      if (!SPECIES[id].tanks.includes(tank)) continue;
      for (const stage of STAGES) state.addFish(tank, id, stage, true);
    }
    return state;
  }
  const manager = new SaveManager(storage);
  const state = new GameState(manager.load());
  for (const event of ['tank', 'fish', 'decor']) state.on(event, () => manager.save(state));
  return state;
}
