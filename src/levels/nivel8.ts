import type { LevelData } from './types';

export const LEVEL_8: LevelData = {
  id: 'nivel-8',
  name: 'Caos Total: Turno Imposible',
  theme: 'volcan',
  durationSec: 260,
  stars: [700, 1450, 2200],
  orders: [
    { recipeId: 'herida', weight: 3 },
    { recipeId: 'fiebre', weight: 3 },
    { recipeId: 'fractura', weight: 2 },
    { recipeId: 'cirugia', weight: 3 },
  ],
  orderIntervalSec: [11, 17],
  maxPatients: 5,
  mutators: true,
  decay: { items: true, dirtyBeds: true, spillSpread: true },
  npcs: [
    { kind: 'becario', enterAtSec: 25, actionEverySec: [12, 18] },
    { kind: 'visitante', enterAtSec: 65, actionEverySec: [14, 20] },
  ],
  events: [
    { type: 'spill', firstAtSec: 35, everySec: [40, 55] },
    { type: 'blackout', firstAtSec: 100, everySec: [65, 85] },
    { type: 'codeBlue', firstAtSec: 130, everySec: [75, 95] },
  ],
  autoGates: [
    { id: 'gate-north', cells: [{ col: 10, row: 2 }, { col: 10, row: 3 }], openSec: 10, closedSec: 6, warnSec: 2, startOpen: true },
    { id: 'gate-south', cells: [{ col: 10, row: 6 }, { col: 10, row: 7 }], openSec: 10, closedSec: 6, warnSec: 2, startOpen: false },
  ],
  portalPairs: [
    { a: { col: 1, row: 2 }, b: { col: 18, row: 2 }, color: 0x2ec4b6 },
  ],
  layout: [
    '####################',
    '#B.B.B.B..#.G.P.N..#',
    '#O........|.......O#',
    '#..C.H....|..K.J.F.#',
    'D..R..12..#>>>>>>v.#',
    'D..R..34..#.....Lv.#',
    '#..C.Z....|..QQ.Av.#',
    '#.........|.....<<.#',
    '#M..T..X.E#..U..Y..#',
    '####################',
  ],
};
