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

const STATS_SAVE_MS = 30000;

function watchVisibility(state, manager) {
  if (typeof document === 'undefined') return;
  let hiddenAt = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      manager.save(state);
    } else if (hiddenAt !== null) {
      state.catchUp(Date.now() - hiddenAt);
      hiddenAt = null;
    }
  });
  window.addEventListener('pagehide', () => manager.save(state));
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
  const save = manager.load();
  const state = new GameState(save);
  if (save?.savedAt) state.catchUp(Date.now() - save.savedAt);
  for (const event of ['tank', 'fish', 'decor', 'cleaned']) state.on(event, () => manager.save(state));
  let lastSave = Date.now();
  state.on('stats', () => {
    if (Date.now() - lastSave < STATS_SAVE_MS) return;
    lastSave = Date.now();
    manager.save(state);
  });
  watchVisibility(state, manager);
  return state;
}
