import type { LevelData } from './types';

export const LEVEL_3: LevelData = {
  id: 'nivel-3',
  name: 'Hospital en Obras',
  durationSec: 240,
  stars: [500, 1100, 1750],
  orders: [
    { recipeId: 'herida', weight: 5 },
    { recipeId: 'fiebre', weight: 4 },
    { recipeId: 'fractura', weight: 2 },
    { recipeId: 'cirugia', weight: 3, availableFromSec: 145 },
  ],
  orderIntervalSec: [13, 19],
  maxPatients: 5,
  events: [
    { type: 'spill', firstAtSec: 35, everySec: [45, 60] },
    { type: 'blackout', firstAtSec: 170, everySec: [65, 85] },
  ],
  layout: [
    '####################',
    '#B.B.B....G....W...#',
    '#..................#',
    '#...C.C..K....W....#',
    'D..R...12....W.....#',
    'D..R...34....W.....#',
    '#...C.C..J....W....#',
    '#..................#',
    '#M..T......X...E...#',
    '####################',
  ],
  mapPhases: [
    {
      id: 'open-east-wing',
      atSec: 55,
      warnSec: 8,
      message: '¡Fin de las obras! Se abre el ala este',
      changes: [
        { col: 15, row: 1, to: '.' }, { col: 15, row: 2, to: '.' },
        { col: 15, row: 3, to: '.' }, { col: 15, row: 4, to: '.' },
        { col: 15, row: 5, to: '.' }, { col: 15, row: 6, to: '.' },
        { col: 15, row: 7, to: '.' },
      ],
    },
    {
      id: 'flood-diagnostic',
      atSec: 115,
      warnSec: 10,
      message: '¡Inundación en diagnóstico! Rodea el corredor',
      changes: [
        { col: 10, row: 7, to: '~' }, { col: 11, row: 7, to: '~' },
        { col: 10, row: 8, to: '~' },
      ],
    },
    {
      id: 'open-surgery',
      atSec: 145,
      warnSec: 8,
      message: '¡Quirófano habilitado! Ya pueden aparecer cirugías',
      changes: [
        { col: 16, row: 1, to: 'Q' }, { col: 17, row: 1, to: 'Q' },
        { col: 18, row: 3, to: 'N' }, { col: 18, row: 2, to: 'A' },
      ],
    },
  ],
};
