/**
 * Esquema de datos de niveles. Los niveles se definen como DATOS (no código).
 * Ver docs/NIVELES.md para el diseño y leyenda de caracteres del `layout`.
 */

/** Leyenda de caracteres del layout ASCII (una cadena de 20 chars por fila, 10 filas). */
export type TileChar = string;

export type LevelTheme = 'hospital' | 'calor' | 'fabrica' | 'espacio' | 'volcan' | 'artico';

export interface LevelOrderSpec {
  /** id de receta/tarea, definido en docs/MECANICAS.md */
  recipeId: string;
  weight: number;
  /** Momento mínimo de aparición para recetas desbloqueadas por el mapa. */
  availableFromSec?: number;
}

export type EventType = 'spill' | 'blackout' | 'codeBlue';

export type NpcKind = 'becario' | 'visitante';

export interface NpcSpec {
  kind: NpcKind;
  enterAtSec: number;
  actionEverySec: readonly [number, number];
}

export interface DecaySpec {
  items: boolean;
  dirtyBeds: boolean;
  spillSpread: boolean;
}

export interface GridCoord {
  col: number;
  row: number;
}

export interface MovingPlatformSpec {
  id: string;
  origin: GridCoord;
  size: { w: number; h: number };
  stops: readonly GridCoord[];
  speedPxPerSec: number;
  pauseAtStopSec: number;
  mode: 'pingpong' | 'loop';
}

export interface AutoGateSpec {
  id: string;
  cells: readonly GridCoord[];
  openSec: number;
  closedSec: number;
  warnSec: number;
  startOpen?: boolean;
}

export interface PortalPairSpec {
  a: GridCoord;
  b: GridCoord;
  color: number;
}

export interface PipePairSpec {
  from: GridCoord;
  to: GridCoord;
}

export interface CellChange {
  col: number;
  row: number;
  to: TileChar;
}

export interface MapPhaseSpec {
  id: string;
  atSec: number;
  warnSec: number;
  message: string;
  changes: readonly CellChange[];
}

export interface LevelEventSpec {
  type: EventType;
  /** Primer disparo (segundos desde el inicio). */
  firstAtSec: number;
  /** Intervalo (min, max) entre repeticiones; omitir para evento único. */
  everySec?: readonly [number, number];
}

export interface LevelData {
  id: string;
  name: string;
  /** Ambiente visual del nivel (por defecto 'hospital'). */
  theme?: LevelTheme;
  /** 10 filas × 20 columnas. Ver leyenda en docs/NIVELES.md */
  layout: readonly string[];
  /** Duración de la partida en segundos. */
  durationSec: number;
  /** Umbrales de puntuación para 1, 2 y 3 estrellas. */
  stars: readonly [number, number, number];
  orders: readonly LevelOrderSpec[];
  /** Segundos entre apariciones de nuevas órdenes (min, max). */
  orderIntervalSec: readonly [number, number];
  /** Eventos de caos (MEC-05). Vacío en niveles tutorial. */
  events: readonly LevelEventSpec[];
  /** Máx. de pacientes simultáneos en la sala (esperando + atendidos). */
  maxPatients: number;
  /** Cambios temporales del layout, aplicados acumulativamente. */
  mapPhases?: readonly MapPhaseSpec[];
  /** NPCs torpes (MEC-08, Fase 9). */
  npcs?: readonly NpcSpec[];
  /** Deterioro con el tiempo (MEC-09, Fase 10). */
  decay?: DecaySpec;
  /** Plataformas móviles (MEC-10, Fase 11). */
  movingPlatforms?: readonly MovingPlatformSpec[];
  /** Puertas automáticas (MEC-10, Fase 11). */
  autoGates?: readonly AutoGateSpec[];
  /** Mutadores globales locos (MEC-11, Fase 12). */
  mutators?: boolean;
  /** Portales teletransportadores O (MEC-12, Fase 13). */
  portalPairs?: readonly PortalPairSpec[];
  /** Tubos neumáticos V (MEC-13, Fase 14). */
  pipePairs?: readonly PipePairSpec[];
  /** Ráfagas de viento e inversión de cintas (MEC-13, Fase 14). */
  windEnabled?: boolean;
}

import { LEVEL_1 } from './nivel1';
import { LEVEL_2 } from './nivel2';
import { LEVEL_3 } from './nivel3';
import { LEVEL_4 } from './nivel4';
import { LEVEL_5 } from './nivel5';
import { LEVEL_6 } from './nivel6';
import { LEVEL_7 } from './nivel7';
import { LEVEL_8 } from './nivel8';
import { LEVEL_9 } from './nivel9';
import { LEVEL_10 } from './nivel10';

/** Registro de niveles diseñados en el juego. */
export const LEVELS: LevelData[] = [
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
  LEVEL_6,
  LEVEL_7,
  LEVEL_8,
  LEVEL_9,
  LEVEL_10,
];

export function getLevelById(id: string): LevelData | undefined {
  return LEVELS.find((l) => l.id === id);
}
