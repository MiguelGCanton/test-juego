import { describe, expect, it } from 'vitest';
import { findPath, isWalkable, movementCost } from './GridPathfinder';

describe('GridPathfinder', () => {
  const grid = ['#####', '#...#', '#.W.#', '#.~.#', '#####'];

  it('encuentra una ruta corta y no incluye el inicio', () => {
    const path = findPath(grid, { col: 1, row: 1 }, { col: 3, row: 1 });
    expect(path).toEqual([{ col: 2, row: 1 }, { col: 3, row: 1 }]);
  });

  it('rodea mamparas y permite atravesar inundación', () => {
    const path = findPath(grid, { col: 1, row: 1 }, { col: 3, row: 3 });
    expect(path.some((cell) => cell.col === 2 && cell.row === 2)).toBe(false);
    expect(path.at(-1)).toEqual({ col: 3, row: 3 });
    expect(movementCost(grid, { col: 2, row: 3 }, { waterCost: 0.6 })).toBe(0.6);
  });

  it('rechaza destinos bloqueados', () => {
    expect(isWalkable(grid, { col: 2, row: 2 })).toBe(false);
    expect(findPath(grid, { col: 1, row: 1 }, { col: 2, row: 2 })).toEqual([]);
  });
});
