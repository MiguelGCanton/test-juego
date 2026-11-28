import { HUD_HEIGHT, TILE_SIZE } from '../config/constants';
import type { GridCoord, MovingPlatformSpec } from '../levels/types';

/**
 * Lógica pura de una plataforma móvil (MEC-10, T-76).
 * Interpola su posición en píxeles entre paradas y calcula el delta `(dx, dy)` por frame.
 */
export class MovingPlatform {
  public readonly spec: MovingPlatformSpec;
  public x: number;
  public y: number;
  private stopIdx = 0;
  private dir = 1;
  private pauseTimer = 0;

  constructor(spec: MovingPlatformSpec) {
    this.spec = spec;
    const first = spec.stops[0] ?? spec.origin;
    this.x = first.col * TILE_SIZE;
    this.y = HUD_HEIGHT + first.row * TILE_SIZE;
    this.pauseTimer = spec.pauseAtStopSec;
  }

  public get widthPx(): number {
    return this.spec.size.w * TILE_SIZE;
  }

  public get heightPx(): number {
    return this.spec.size.h * TILE_SIZE;
  }

  public containsWorldPoint(wx: number, wy: number): boolean {
    return (
      wx >= this.x &&
      wx <= this.x + this.widthPx &&
      wy >= this.y &&
      wy <= this.y + this.heightPx
    );
  }

  public getCurrentTopLeftCell(): GridCoord {
    return {
      col: Math.round(this.x / TILE_SIZE),
      row: Math.round((this.y - HUD_HEIGHT) / TILE_SIZE),
    };
  }

  public update(dt: number): { dx: number; dy: number } {
    if (this.spec.stops.length < 2 || dt <= 0) return { dx: 0, dy: 0 };

    if (this.pauseTimer > 0) {
      this.pauseTimer = Math.max(0, this.pauseTimer - dt);
      return { dx: 0, dy: 0 };
    }

    const nextIdx = this.getNextStopIndex();
    const target = this.spec.stops[nextIdx]!;
    const tx = target.col * TILE_SIZE;
    const ty = HUD_HEIGHT + target.row * TILE_SIZE;

    const remX = tx - this.x;
    const remY = ty - this.y;
    const dist = Math.hypot(remX, remY);
    const step = this.spec.speedPxPerSec * dt;

    const prevX = this.x;
    const prevY = this.y;

    if (dist <= step) {
      this.x = tx;
      this.y = ty;
      this.stopIdx = nextIdx;
      if (this.spec.mode === 'pingpong') {
        if (this.stopIdx === this.spec.stops.length - 1) this.dir = -1;
        else if (this.stopIdx === 0) this.dir = 1;
      }
      this.pauseTimer = this.spec.pauseAtStopSec;
    } else {
      this.x += (remX / dist) * step;
      this.y += (remY / dist) * step;
    }

    return { dx: this.x - prevX, dy: this.y - prevY };
  }

  private getNextStopIndex(): number {
    if (this.spec.mode === 'loop') {
      return (this.stopIdx + 1) % this.spec.stops.length;
    }
    const candidate = this.stopIdx + this.dir;
    if (candidate >= this.spec.stops.length) return this.spec.stops.length - 2;
    if (candidate < 0) return 1;
    return candidate;
  }
}
