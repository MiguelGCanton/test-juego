import type { LevelData } from './types';

/**
 * Nivel 9 — "El Gran Atrio (3 Salas)" (60x10, triple de ancho).
 * Tres habitaciones conectadas:
 *  - Sala 1 (cols 0..19): Urgencias (D, R, B x4, T, M, H, Z)
 *  - Sala 2 (cols 20..39): Atrio central tapado por 4 NPCs y mamparas/inundación cambiantes
 *  - Sala 3 (cols 40..59): Quirófano y salida de altas (Q, N, L, A, F, U, E)
 */
export const LEVEL_9: LevelData = {
  id: 'nivel-9',
  name: 'El Gran Atrio (3 Salas)',
  theme: 'artico',
  durationSec: 300,
  stars: [600, 1300, 2100],
  orders: [
    { recipeId: 'herida', weight: 3 },
    { recipeId: 'fiebre', weight: 3 },
    { recipeId: 'fractura', weight: 2 },
    { recipeId: 'cirugia', weight: 3 },
  ],
  orderIntervalSec: [12, 18],
  maxPatients: 6,
  events: [
    { type: 'spill', firstAtSec: 35, everySec: [35, 50] },
    { type: 'blackout', firstAtSec: 120, everySec: [70, 90] },
  ],
  decay: { items: true, dirtyBeds: true, spillSpread: true },
  npcs: [
    { kind: 'visitante', enterAtSec: 10, actionEverySec: [8, 13] },
    { kind: 'becario', enterAtSec: 18, actionEverySec: [10, 15] },
    { kind: 'visitante', enterAtSec: 35, actionEverySec: [9, 14] },
    { kind: 'becario', enterAtSec: 55, actionEverySec: [11, 16] },
  ],
  mapPhases: [
    {
      id: 'atrio-choke-1',
      atSec: 45,
      warnSec: 8,
      message: '¡Obras en el atrio central! Paso estrecho',
      changes: [
        { col: 26, row: 2, to: 'W' },
        { col: 26, row: 3, to: 'W' },
        { col: 26, row: 6, to: 'W' },
        { col: 26, row: 7, to: 'W' },
        { col: 30, row: 4, to: '~' },
        { col: 30, row: 5, to: '~' },
      ],
    },
    {
      id: 'atrio-shift-2',
      atSec: 105,
      warnSec: 8,
      message: '¡El atrio central cambia de ruta!',
      changes: [
        { col: 26, row: 2, to: '.' },
        { col: 26, row: 3, to: '.' },
        { col: 26, row: 6, to: '.' },
        { col: 26, row: 7, to: '.' },
        { col: 32, row: 2, to: 'W' },
        { col: 32, row: 4, to: 'W' },
        { col: 32, row: 5, to: 'W' },
        { col: 32, row: 7, to: 'W' },
      ],
    },
    {
      id: 'atrio-flood-3',
      atSec: 175,
      warnSec: 8,
      message: '¡Tubería rota en el atrio central!',
      changes: [
        { col: 32, row: 4, to: '.' },
        { col: 32, row: 5, to: '.' },
        { col: 25, row: 4, to: '~' },
        { col: 25, row: 5, to: '~' },
        { col: 29, row: 4, to: '~' },
        { col: 29, row: 5, to: '~' },
      ],
    },
  ],
  layout: [
    '############################################################',
    '#B.B.B.B...........#....G.P............#....N...QQ.........#',
    '#...........H......#...................#...................#',
    '#..................#........K.....C....#..............L...F#',
    'D..R....12...........C.................#....C..............#',
    'D..R....34...........C.....................................#',
    '#..................#........J.....C.......................A#',
    '#...........Z......#...................#....H.Z.......U....#',
    '#M..T..............#..............X....#..................E#',
    '############################################################',
  ],
};
