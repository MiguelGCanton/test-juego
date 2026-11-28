import type { LevelData } from './types';

export const LEVEL_5: LevelData = {
  id: 'nivel-5',
  name: 'Ola de Calor',
  theme: 'calor',
  durationSec: 240,
  stars: [550, 1200, 1800],
  orders: [
    { recipeId: 'herida', weight: 3 },
    { recipeId: 'fiebre', weight: 3 },
    { recipeId: 'fractura', weight: 2 },
    { recipeId: 'cirugia', weight: 3 },
  ],
  orderIntervalSec: [12, 18],
  maxPatients: 5,
  events: [
    { type: 'spill', firstAtSec: 40, everySec: [40, 55] },
    { type: 'blackout', firstAtSec: 110, everySec: [70, 90] },
  ],
  decay: { items: true, dirtyBeds: true, spillSpread: true },
  npcs: [{ kind: 'becario', enterAtSec: 60, actionEverySec: [12, 18] }],
  layout: [
    '####################',
    '#B.B....HUH.....B.B#',
    '#..................#',
    '#..G.P..C..C..N.F..#',
    'D..R...12..34......#',
    'D..R...............#',
    '#..K.J..Z..Z..L.A..#',
    '#..................#',
    '#M..T....X....QQ..E#',
    '####################',
  ],
};
