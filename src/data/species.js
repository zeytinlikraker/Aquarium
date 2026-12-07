export const STAGES = ['egg', 'fry', 'juvenile', 'adult'];
export const TANK_CAPACITY = 12;

export const SPECIES = {
  guppy: { id: 'guppy', tanks: ['freshwater', 'night'], speed: 15, zone: [0.1, 0.85], school: false, capacity: 1, price: 0 },
  neon_tetra: { id: 'neon_tetra', tanks: ['freshwater', 'night'], speed: 18, zone: [0.2, 0.7], school: true, capacity: 1, price: 40 },
  angelfish: { id: 'angelfish', tanks: ['freshwater', 'night'], speed: 9, zone: [0.1, 0.75], school: false, capacity: 1, price: 90 },
  corydoras: { id: 'corydoras', tanks: ['freshwater', 'night'], speed: 11, zone: [0.97, 1], school: true, capacity: 1, price: 60 },
  betta: { id: 'betta', tanks: ['freshwater', 'night'], speed: 10, zone: [0.1, 0.6], school: false, capacity: 1, price: 70 },
  flowerhorn: { id: 'flowerhorn', tanks: ['freshwater', 'night'], speed: 8, zone: [0.3, 0.85], school: false, capacity: 2, price: 300 },
};

export const SPECIES_IDS = Object.keys(SPECIES);
