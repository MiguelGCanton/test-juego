import { TILE_SIZE } from '../config/constants';
import type { CrazyConfig } from '../config/crazy';
import type { Item } from './Item';

export interface ThrowCollisionQuery {
  isWallAt(wx: number, wy: number): boolean;
  isVoidAt(wx: number, wy: number): boolean;
  findCatchablePlayerAt(wx: number, wy: number, ownerId: string): string | null;
  findEmptyCounterAt(wx: number, wy: number): string | null;
  hitVisitanteAt(wx: number, wy: number): boolean;
}

export type ThrowResult =
  | { status: 'flying' }
  | { status: 'caught'; playerId: string }
  | { status: 'placed'; counterKey: string }
  | { status: 'stumbled' }
  | { status: 'landed' }
  | { status: 'lost' };

/**
 * Simulación pura de un ítem lanzado en línea recta (MEC-11, T-82).
 */
export class ThrownItem {
  public readonly item: Item;
  public readonly ownerId: string;
  public x: number;
  public y: number;
  private readonly dirX: number;
  private readonly dirY: number;
  private readonly speed: number;
  private remainingPx: number;

  constructor(
    item: Item,
    ownerId: string,
    startX: number,
    startY: number,
    dirX: number,
    dirY: number,
    cfg: CrazyConfig['throw'],
  ) {
    this.item = item;
    this.ownerId = ownerId;
    this.x = startX;
    this.y = startY;
    const len = Math.hypot(dirX, dirY) || 1;
    this.dirX = dirX / len;
    this.dirY = dirY / len;
    this.speed = cfg.speed;
    const rangeCells = item.definition.isHeavy ? cfg.heavyRangeCells : cfg.rangeCells;
    this.remainingPx = rangeCells * TILE_SIZE;
  }

  public step(dt: number, query: ThrowCollisionQuery): ThrowResult {
    const stepPx = Math.min(this.remainingPx, this.speed * Math.max(0, dt));
    const nx = this.x + this.dirX * stepPx;
    const ny = this.y + this.dirY * stepPx;

    if (query.isWallAt(nx, ny)) {
      return query.isVoidAt(this.x, this.y) ? { status: 'lost' } : { status: 'landed' };
    }

    this.x = nx;
    this.y = ny;
    this.remainingPx -= stepPx;

    const catcherId = query.findCatchablePlayerAt(this.x, this.y, this.ownerId);
    if (catcherId) return { status: 'caught', playerId: catcherId };

    if (query.hitVisitanteAt(this.x, this.y)) return { status: 'stumbled' };

    const counterKey = query.findEmptyCounterAt(this.x, this.y);
    if (counterKey) return { status: 'placed', counterKey };

    if (this.remainingPx <= 0) {
      return query.isVoidAt(this.x, this.y) ? { status: 'lost' } : { status: 'landed' };
    }

    return { status: 'flying' };
  }
}
