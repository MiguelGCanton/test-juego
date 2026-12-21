import { GRID_COLS, GRID_ROWS, HUD_HEIGHT, TILE_SIZE } from '../config/constants';
import type { LevelData, TileChar } from './types';

export interface GridPos {
  col: number;
  row: number;
}

export interface PlayerSpawn extends GridPos {
  playerIndex: number;
}

export interface StationPos extends GridPos {
  char: string;
}

export interface ParsedLevel {
  data: LevelData;
  grid: string[][];
  spawns: PlayerSpawn[];
  doors: GridPos[];
  triage: GridPos[];
  beds: GridPos[];
  exits: GridPos[];
  stretcherSpawns: GridPos[];
  stations: StationPos[];
  walls: GridPos[];
  floors: GridPos[];
  waters: GridPos[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Convierte coordenadas de cuadrícula (col, fila) a coordenadas en el mundo en px.
 * Por defecto devuelve el CENTRO de la celda.
 */
export function cellToWorld(col: number, row: number, center = true): { x: number; y: number } {
  const offset = center ? TILE_SIZE / 2 : 0;
  return {
    x: col * TILE_SIZE + offset,
    y: HUD_HEIGHT + row * TILE_SIZE + offset,
  };
}

/**
 * Convierte una posición en el mundo a celda de la cuadrícula.
 */
export function worldToCell(x: number, y: number): GridPos {
  return {
    col: Math.floor(x / TILE_SIZE),
    row: Math.floor((y - HUD_HEIGHT) / TILE_SIZE),
  };
}

/**
 * Comprueba si una celda está dentro de los límites de la rejilla.
 */
export function isInsideGrid(col: number, row: number, cols = GRID_COLS, rows = GRID_ROWS): boolean {
  return col >= 0 && col < cols && row >= 0 && row < rows;
}

/**
 * Caracteres que representan estaciones u obstáculos sólidos.
 */
export const SOLID_STATION_CHARS = new Set([
  'R', 'B', 'C', 'G', 'P', 'K', 'J', 'X', 'M', 'L', 'A', 'Q', 'N', 'F', 'U', 'H', 'Z', 'Y', 'V', 'S'
]);

/**
 * Caracteres transitables a pie.
 */
export const WALKABLE_CHARS = new Set([
  '.', '1', '2', '3', '4', 'D', 'E', 'T',
  '>', '<', '^', 'v', '=', '_', '|', 'O',
]);
export const MAP_WALKABLE_CHARS = new Set([...WALKABLE_CHARS, '~']);

/**
 * Parsea el layout de un nivel extrayendo todas sus entidades y posiciones.
 */
export function parseLayout(level: LevelData): ParsedLevel {
  const grid: string[][] = [];
  const spawns: PlayerSpawn[] = [];
  const doors: GridPos[] = [];
  const triage: GridPos[] = [];
  const beds: GridPos[] = [];
  const exits: GridPos[] = [];
  const stretcherSpawns: GridPos[] = [];
  const stations: StationPos[] = [];
  const walls: GridPos[] = [];
  const floors: GridPos[] = [];
  const waters: GridPos[] = [];

  for (let r = 0; r < level.layout.length; r++) {
    const rowStr = level.layout[r];
    const rowChars: string[] = [];

    for (let c = 0; c < rowStr.length; c++) {
      const char = rowStr[c];
      rowChars.push(char);
      const pos: GridPos = { col: c, row: r };

      if (char === '#' || char === 'W') {
        walls.push(pos);
      } else if (char >= '1' && char <= '4') {
        spawns.push({ col: c, row: r, playerIndex: parseInt(char, 10) - 1 });
        floors.push(pos);
      } else if (char === '.' || char === '~' || char === '>' || char === '<' || char === '^' || char === 'v' || char === '=' || char === '|' || char === 'O') {
        floors.push(pos);
        if (char === '~') waters.push(pos);
      } else if (char === '_') {
        // El foso solo es transitable cuando una plataforma móvil lo cubre
      } else if (char === 'D') {
        doors.push(pos);
        floors.push(pos);
      } else if (char === 'R') {
        triage.push(pos);
        stations.push({ col: c, row: r, char });
      } else if (char === 'B') {
        beds.push(pos);
        stations.push({ col: c, row: r, char });
      } else if (char === 'E') {
        exits.push(pos);
        floors.push(pos);
      } else if (char === 'T') {
        stretcherSpawns.push(pos);
        floors.push(pos);
      } else if (SOLID_STATION_CHARS.has(char)) {
        stations.push({ col: c, row: r, char });
      }
    }
    grid.push(rowChars);
  }

  // Ordenar spawns por índice de jugador (0 a 3)
  spawns.sort((a, b) => a.playerIndex - b.playerIndex);

  return {
    data: level,
    grid,
    spawns,
    doors,
    triage,
    beds,
    exits,
    stretcherSpawns,
    stations,
    walls,
    floors,
    waters,
  };
}

export function applyCellChanges(
  layout: readonly string[],
  changes: readonly { col: number; row: number; to: TileChar }[]
): string[] {
  const next = layout.map((row) => row.split(''));
  for (const change of changes) {
    if (next[change.row]?.[change.col] !== undefined) {
      next[change.row]![change.col] = change.to;
    }
  }
  return next.map((row) => row.join(''));
}

function isStationChar(char: string): boolean {
  return SOLID_STATION_CHARS.has(char);
}

function isAllowedTransition(from: string, to: string): boolean {
  if (from === to) return true;
  if ((from === 'W' && to === '.') || (from === '.' && to === 'W')) return true;
  if ((from === '.' && to === '~') || (from === '~' && to === '.')) return true;
  return from === '.' && isStationChar(to);
}

function hasAccessibleStation(level: LevelData, layout: readonly string[]): boolean {
  const cols = layout[0]?.length ?? GRID_COLS;
  const rows = layout.length;
  const parsed = parseLayout({ ...level, layout });
  const start = parsed.spawns[0];
  if (!start) return false;
  const visited = new Set([`${start.col},${start.row}`]);
  const queue: GridPos[] = [start];
  while (queue.length) {
    const current = queue.shift()!;
    for (const direction of [{ col: 0, row: -1 }, { col: 0, row: 1 }, { col: -1, row: 0 }, { col: 1, row: 0 }]) {
      const col = current.col + direction.col;
      const row = current.row + direction.row;
      const key = `${col},${row}`;
      if (!isInsideGrid(col, row, cols, rows) || visited.has(key)) continue;
      if (MAP_WALKABLE_CHARS.has(layout[row]![col]!)) {
        visited.add(key);
        queue.push({ col, row });
      }
    }
  }
  return parsed.stations.every((station) =>
    [{ col: 0, row: -1 }, { col: 0, row: 1 }, { col: -1, row: 0 }, { col: 1, row: 0 }]
      .some((direction) => visited.has(`${station.col + direction.col},${station.row + direction.row}`))
  );
}

function validateMapPhases(level: LevelData, errors: string[], cols: number): void {
  let layout = level.layout;
  let previousAt = -1;
  const seenPhaseIds = new Set<string>();
  for (const phase of [...(level.mapPhases ?? [])].sort((a, b) => a.atSec - b.atSec)) {
    if (seenPhaseIds.has(phase.id)) errors.push(`La fase de mapa "${phase.id}" está duplicada.`);
    seenPhaseIds.add(phase.id);
    if (phase.atSec <= previousAt) errors.push(`Las fases de mapa deben tener momentos estrictamente crecientes.`);
    if (phase.atSec < 0 || phase.warnSec < 0 || phase.warnSec > phase.atSec) {
      errors.push(`La fase "${phase.id}" tiene tiempos inválidos.`);
    }
    const phaseChanges = new Set<string>();
    for (const change of phase.changes) {
      const key = `${change.col},${change.row}`;
      if (!isInsideGrid(change.col, change.row, cols, GRID_ROWS)) {
        errors.push(`La fase "${phase.id}" cambia una celda fuera de la rejilla (${key}).`);
        continue;
      }
      if (phaseChanges.has(key)) errors.push(`La fase "${phase.id}" cambia dos veces la celda (${key}).`);
      phaseChanges.add(key);
      const from = layout[change.row]![change.col]!;
      if (!isAllowedTransition(from, change.to)) {
        errors.push(`Transición no permitida en "${phase.id}" (${key}): "${from}" → "${change.to}".`);
      }
      if (change.to === 'D') errors.push(`Una fase no puede mover ni crear puertas D.`);
      if (from !== 'W' && from !== '.' && from !== '~' && from !== change.to) {
        errors.push(`La fase "${phase.id}" no puede reemplazar la celda ocupada (${key}).`);
      }
    }
    layout = applyCellChanges(layout, phase.changes);
    if (!hasAccessibleStation(level, layout)) {
      errors.push(`La fase "${phase.id}" deja una estación inaccesible.`);
    }
    previousAt = phase.atSec;
  }
}

/**
 * Valida que un nivel cumpla todas las reglas del juego (docs/NIVELES.md §Reglas de validez).
 */
export function validateLevel(level: LevelData): ValidationResult {
  const errors: string[] = [];

  // 1. Dimensiones 10 filas x múltiplo de 20 columnas (20, 40, 60...)
  if (!level.layout || level.layout.length !== GRID_ROWS) {
    errors.push(`El nivel debe tener exactamente ${GRID_ROWS} filas (tiene ${level.layout?.length ?? 0}).`);
  }

  const cols = level.layout?.[0]?.length ?? 0;
  if (cols < GRID_COLS || cols % GRID_COLS !== 0) {
    errors.push(`El nivel debe tener un múltiplo de ${GRID_COLS} columnas (tiene ${cols}).`);
  }

  for (let r = 0; r < (level.layout?.length ?? 0); r++) {
    if (level.layout[r].length !== cols) {
      errors.push(`La fila ${r} debe tener exactamente ${cols} columnas (tiene ${level.layout[r].length}).`);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  validateMapPhases(level, errors, cols);

  // 2. Perímetro '#' salvo 'D' (puertas)
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      const isPerimeter = r === 0 || r === GRID_ROWS - 1 || c === 0 || c === cols - 1;
      if (isPerimeter) {
        const char = level.layout[r][c];
        if (char !== '#' && char !== 'D') {
          errors.push(`El perímetro en (${c}, ${r}) debe ser '#' o 'D', encontrado '${char}'.`);
        }
      }
    }
  }

  // 3. Spawns exactos 1, 2, 3, 4
  const spawnCounts: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0 };
  let dCount = 0;
  let rCount = 0;
  let eCount = 0;
  let tCount = 0;

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      const char = level.layout[r][c];
      if (char in spawnCounts) spawnCounts[char]++;
      if (char === 'D') dCount++;
      if (char === 'R') rCount++;
      if (char === 'E') eCount++;
      if (char === 'T') tCount++;
    }
  }

  for (const s of ['1', '2', '3', '4']) {
    if (spawnCounts[s] !== 1) {
      errors.push(`Debe existir exactamente un spawn '${s}' (encontrados ${spawnCounts[s]}).`);
    }
  }

  // 4. Al menos 1 D, R, E, T
  if (dCount < 1) errors.push('Debe existir al menos 1 puerta de ingreso "D".');
  if (rCount < 1) errors.push('Debe existir al menos 1 mostrador de triaje "R".');
  if (eCount < 1) errors.push('Debe existir al menos 1 salida de altas "E".');
  if (tCount < 1) errors.push('Debe existir al menos 1 posición de camilla "T".');

  // 5. Celdas transitables alcanzables desde spawn 1 mediante BFS
  const parsed = parseLayout(level);
  if (parsed.spawns.length > 0) {
    const start = parsed.spawns[0];
    const visited = new Set<string>();
    const queue: GridPos[] = [{ col: start.col, row: start.row }];
    visited.add(`${start.col},${start.row}`);

    const directions = [
      { col: 0, row: -1 },
      { col: 0, row: 1 },
      { col: -1, row: 0 },
      { col: 1, row: 0 },
    ];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const d of directions) {
        const nc = cur.col + d.col;
        const nr = cur.row + d.row;
        const key = `${nc},${nr}`;
        if (isInsideGrid(nc, nr, cols, GRID_ROWS) && !visited.has(key)) {
          const char = level.layout[nr][nc];
          if (WALKABLE_CHARS.has(char)) {
            visited.add(key);
            queue.push({ col: nc, row: nr });
          }
        }
      }
    }

    // Verificar que todos los floors/spawns/exits/camillas transitables fueron alcanzados
    for (const floor of parsed.floors) {
      const key = `${floor.col},${floor.row}`;
      if (!visited.has(key)) {
        errors.push(`Celda transitable inalcanzable en (${floor.col}, ${floor.row}).`);
      }
    }
  }

  if (level.movingPlatforms) {
    level.movingPlatforms.forEach((plat) => {
      if (plat.stops.length < 2) {
        errors.push(`Plataforma "${plat.id}": debe tener al menos 2 paradas.`);
      }
      for (const stop of plat.stops) {
        for (let dy = 0; dy < plat.size.h; dy++) {
          for (let dx = 0; dx < plat.size.w; dx++) {
            const c = stop.col + dx;
            const r = stop.row + dy;
            if (!isInsideGrid(c, r, cols, GRID_ROWS)) {
              errors.push(`Plataforma "${plat.id}": parada fuera de la rejilla en (${c}, ${r}).`);
              continue;
            }
            const ch = level.layout[r]![c]!;
            if (ch === '#' || ch === 'D') {
              errors.push(`Plataforma "${plat.id}": no puede pisar pared o puerta en (${c}, ${r}).`);
            }
          }
        }
      }
    });
  }

  if (level.autoGates) {
    level.autoGates.forEach((gate) => {
      if (gate.openSec <= 0 || gate.closedSec <= 0) {
        errors.push(`Puerta "${gate.id}": openSec y closedSec deben ser > 0.`);
      }
      for (const cell of gate.cells) {
        if (!isInsideGrid(cell.col, cell.row, cols, GRID_ROWS)) {
          errors.push(`Puerta "${gate.id}": celda fuera de la rejilla (${cell.col}, ${cell.row}).`);
        }
      }
    });
  }

  if (level.npcs) {
    level.npcs.forEach((npc, idx) => {
      if (npc.kind !== 'becario' && npc.kind !== 'visitante') {
        errors.push(`NPC #${idx + 1}: tipo inválido '${String(npc.kind)}'.`);
      }
      if (npc.enterAtSec < 0 || npc.enterAtSec >= level.durationSec) {
        errors.push(`NPC #${idx + 1}: enterAtSec (${npc.enterAtSec}) debe estar en [0, ${level.durationSec}).`);
      }
      const [minInt, maxInt] = npc.actionEverySec;
      if (minInt <= 0 || minInt > maxInt) {
        errors.push(`NPC #${idx + 1}: actionEverySec inválido [${minInt}, ${maxInt}].`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
