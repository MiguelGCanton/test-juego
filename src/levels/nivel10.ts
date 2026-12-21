import type { LevelData } from './types';

export const LEVEL_10: LevelData = {
  id: 'nivel-10',
  name: 'Hospital Modded: Tubos y Viento',
  theme: 'volcan',
  durationSec: 260,
  stars: [650, 1400, 2150],
  orders: [
    { recipeId: 'herida', weight: 3 },
    { recipeId: 'fiebre', weight: 3 },
    { recipeId: 'fractura', weight: 2 },
    { recipeId: 'cirugia', weight: 3 },
  ],
  orderIntervalSec: [12, 18],
  maxPatients: 5,
  windEnabled: true,
  decay: { items: true, dirtyBeds: true, spillSpread: true },
  events: [
    { type: 'spill', firstAtSec: 40, everySec: [45, 65] },
    { type: 'codeBlue', firstAtSec: 120, everySec: [70, 95] },
  ],
  portalPairs: [
    { a: { col: 1, row: 2 }, b: { col: 38, row: 6 }, color: 0x00e5ff },
  ],
  pipePairs: [
    { from: { col: 16, row: 1 }, to: { col: 21, row: 3 } },
    { from: { col: 16, row: 7 }, to: { col: 21, row: 7 } },
  ],
  layout: [
    '########################################',
    '#B.B.B.B........V..#..v........G.P.N..F#',
    '#O.................#...................#',
    '#..C.H......S......#..C.....K..J.......#',
    'D..R....12.............................#',
    'D..R....34.............................#',
    '#..C.Z.............#.......QQ....L.A..O#',
    '#...............V..#..^................#',
    '#M..T......X.......#.......>>>>>>....E.#',
    '########################################',
  ],
};
