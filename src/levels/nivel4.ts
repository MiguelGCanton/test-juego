import type { LevelData } from './types';

export const LEVEL_4: LevelData = {
  id: 'nivel-4',
  name: 'Hora de Visitas',
  durationSec: 210,
  stars: [400, 900, 1400],
  orders: [
    { recipeId: 'herida', weight: 4 },
    { recipeId: 'fiebre', weight: 4 },
    { recipeId: 'fractura', weight: 2 },
  ],
  orderIntervalSec: [14, 20],
  maxPatients: 4,
  events: [{ type: 'spill', firstAtSec: 60, everySec: [50, 70] }],
  npcs: [
    { kind: 'becario', enterAtSec: 20, actionEverySec: [10, 16] },
    { kind: 'visitante', enterAtSec: 50, actionEverySec: [12, 18] },
  ],
  layout: [
    '####################',
    '#B.B.B.B....G.P.M..#',
    '#..................#',
    '#..C...C...K..K....#',
    'D..R....12.........#',
    'D..R....34.........#',
    '#..C...C...J..J....#',
    '#..................#',
    '#...T.....X.....C.E#',
    '####################',
  ],
};
