import type { GridPos } from '../levels/LevelLoader';
import { MAP_WALKABLE_CHARS } from '../levels/LevelLoader';

export interface PathfinderOptions {
  walkable?: ReadonlySet<string>;
  waterCost?: number;
}

export function isWalkable(
  grid: readonly string[],
  pos: GridPos,
  walkable: ReadonlySet<string> = MAP_WALKABLE_CHARS
): boolean {
  return grid[pos.row]?.[pos.col] !== undefined && walkable.has(grid[pos.row]![pos.col]!);
}

/**
 * BFS determinista en cuatro direcciones. El camino no incluye la celda inicial.
 * `waterCost` se acepta para que las entidades puedan consultar el coste semántico
 * de inundación sin cambiar el algoritmo uniforme de esta primera versión.
 */
export function findPath(
  grid: readonly string[],
  start: GridPos,
  goal: GridPos,
  options: PathfinderOptions = {}
): GridPos[] {
  const walkable = options.walkable ?? MAP_WALKABLE_CHARS;
  if (!isWalkable(grid, start, walkable) || !isWalkable(grid, goal, walkable)) return [];
  if (start.col === goal.col && start.row === goal.row) return [];

  const queue: GridPos[] = [start];
  const parents = new Map<string, GridPos | null>([[key(start), null]]);
  const directions = [
    { col: 0, row: -1 }, { col: 1, row: 0 },
    { col: 0, row: 1 }, { col: -1, row: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const direction of directions) {
      const next = { col: current.col + direction.col, row: current.row + direction.row };
      const nextKey = key(next);
      if (parents.has(nextKey) || !isWalkable(grid, next, walkable)) continue;
      parents.set(nextKey, current);
      if (next.col === goal.col && next.row === goal.row) {
        return reconstructPath(parents, next);
      }
      queue.push(next);
    }
  }
  return [];
}

export function movementCost(grid: readonly string[], pos: GridPos, options: PathfinderOptions = {}): number {
  if (!isWalkable(grid, pos, options.walkable ?? MAP_WALKABLE_CHARS)) return Number.POSITIVE_INFINITY;
  return grid[pos.row]![pos.col] === '~' ? (options.waterCost ?? 1) : 1;
}

function key(pos: GridPos): string {
  return `${pos.col},${pos.row}`;
}

function reconstructPath(parents: Map<string, GridPos | null>, end: GridPos): GridPos[] {
  const result: GridPos[] = [];
  let current: GridPos | null = end;
  while (current) {
    result.push(current);
    current = parents.get(key(current)) ?? null;
  }
  result.reverse();
  return result.slice(1);
}
