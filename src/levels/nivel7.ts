import type { LevelData } from './types';

export const LEVEL_7: LevelData = {
  id: 'nivel-7',
  name: 'Ala de Gravedad Cero',
  theme: 'espacio',
  durationSec: 240,
  stars: [550, 1150, 1750],
  orders: [
    { recipeId: 'herida', weight: 4 },
    { recipeId: 'fiebre', weight: 4 },
    { recipeId: 'fractura', weight: 3 },
  ],
  orderIntervalSec: [12, 18],
  maxPatients: 5,
  events: [],
  mutators: true,
  movingPlatforms: [
    {
      id: 'plat-top',
      origin: { col: 6, row: 1 },
      size: { w: 2, h: 1 },
      stops: [
        { col: 6, row: 1 },
        { col: 12, row: 1 },
      ],
      speedPxPerSec: 70,
      pauseAtStopSec: 2.5,
      mode: 'pingpong',
    },
    {
      id: 'plat-mid',
      origin: { col: 6, row: 4 },
      size: { w: 3, h: 2 },
      stops: [
        { col: 6, row: 4 },
        { col: 11, row: 4 },
      ],
      speedPxPerSec: 65,
      pauseAtStopSec: 2,
      mode: 'pingpong',
    },
    {
      id: 'plat-bot',
      origin: { col: 6, row: 8 },
      size: { w: 2, h: 1 },
      stops: [
        { col: 6, row: 8 },
        { col: 12, row: 8 },
      ],
      speedPxPerSec: 70,
      pauseAtStopSec: 2.5,
      mode: 'pingpong',
    },
  ],
  layout: [
    '####################',
    '#B.B..J=______.G.P.#',
    '#.....________...Y.#',
    'D..R..________..C..#',
    'D..R..===_____..X..#',
    '#.12..===_____.....#',
    '#.34.T________..E..#',
    '#B.B..________.....#',
    '#M....K=______.C...#',
    '####################',
  ],
};
