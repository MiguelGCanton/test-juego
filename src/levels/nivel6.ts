import type { LevelData } from './types';

export const LEVEL_6: LevelData = {
  id: 'nivel-6',
  name: 'Pasillo Exprés',
  theme: 'fabrica',
  durationSec: 220,
  stars: [450, 950, 1450],
  orders: [
    { recipeId: 'herida', weight: 4 },
    { recipeId: 'fiebre', weight: 4 },
    { recipeId: 'fractura', weight: 3 },
  ],
  orderIntervalSec: [13, 19],
  maxPatients: 4,
  events: [{ type: 'spill', firstAtSec: 50, everySec: [45, 65] }],
  movingPlatforms: [
    {
      id: 'rail-central',
      origin: { col: 1, row: 5 },
      size: { w: 3, h: 1 },
      stops: [
        { col: 1, row: 5 },
        { col: 15, row: 5 },
      ],
      speedPxPerSec: 80,
      pauseAtStopSec: 2,
      mode: 'pingpong',
    },
  ],
  layout: [
    '####################',
    '#B.B.B.B..........E#',
    '#..................#',
    'D..R....12....C....#',
    'D..R....34..T......#',
    '#===______________.#',
    '#..................#',
    '#.>>>>>>>>>>>......#',
    '#M.G.P...C..K.J..X.#',
    '####################',
  ],
};
