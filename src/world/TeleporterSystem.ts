import type { GridPos } from '../levels/LevelLoader';
import type { PortalPairSpec } from '../levels/types';

/**
 * Sistema puro de portales bidireccionales 'O' con enfriamiento por entidad (MEC-12, T-89).
 */
export class TeleporterSystem {
  private readonly links = new Map<string, { dest: GridPos; color: number }>();
  private readonly cooldowns = new Map<string, number>();
  private readonly cooldownSec: number;

  constructor(pairs: readonly PortalPairSpec[], cooldownSec: number) {
    this.cooldownSec = cooldownSec;
    for (const pair of pairs) {
      this.links.set(`${pair.a.col},${pair.a.row}`, { dest: pair.b, color: pair.color });
      this.links.set(`${pair.b.col},${pair.b.row}`, { dest: pair.a, color: pair.color });
    }
  }

  public tick(dt: number): void {
    for (const [id, rem] of this.cooldowns.entries()) {
      const next = rem - dt;
      if (next <= 0) this.cooldowns.delete(id);
      else this.cooldowns.set(id, next);
    }
  }

  public tryTeleport(entityId: string, cell: GridPos): GridPos | null {
    if (this.cooldowns.has(entityId)) return null;
    const link = this.links.get(`${cell.col},${cell.row}`);
    if (!link) return null;
    this.cooldowns.set(entityId, this.cooldownSec);
    return link.dest;
  }
}
