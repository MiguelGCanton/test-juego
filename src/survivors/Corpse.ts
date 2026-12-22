import type { GridPos } from '../levels/LevelLoader';

export interface Corpse {
  readonly id: string;
  readonly ailmentName: string;
  readonly isAlien: boolean;
  x: number;
  y: number;
  bedCell: GridPos | null;
  carriedByDeviceId: string | null;
  ageSec: number;
}

/**
 * Gestiona cadáveres persistentes en el hospital:
 * - No desaparecen cuando muere un paciente.
 * - Si murió en una cama, la cama queda bloqueada hasta recoger el cuerpo.
 * - Un jugador puede apilar múltiples cadáveres según su mejora de capacidad.
 */
export class CorpseManager {
  private readonly corpses: Corpse[] = [];
  private nextId = 1;

  public spawn(
    x: number,
    y: number,
    ailmentName: string,
    isAlien: boolean,
    bedCell: GridPos | null = null
  ): Corpse {
    const corpse: Corpse = {
      id: `corpse-${this.nextId++}`,
      ailmentName,
      isAlien,
      x,
      y,
      bedCell,
      carriedByDeviceId: null,
      ageSec: 0,
    };
    this.corpses.push(corpse);
    return corpse;
  }

  public getAll(): readonly Corpse[] {
    return this.corpses;
  }

  public getCarriedBy(deviceId: string): Corpse[] {
    return this.corpses.filter((c) => c.carriedByDeviceId === deviceId);
  }

  public getCarriedCount(deviceId: string): number {
    let count = 0;
    for (const c of this.corpses) {
      if (c.carriedByDeviceId === deviceId) count += 1;
    }
    return count;
  }

  public getUncarriedCount(): number {
    let count = 0;
    for (const c of this.corpses) {
      if (c.carriedByDeviceId === null) count += 1;
    }
    return count;
  }

  public isBedBlockedByCorpse(cell: GridPos): boolean {
    return this.corpses.some(
      (c) => c.carriedByDeviceId === null && c.bedCell?.col === cell.col && c.bedCell?.row === cell.row
    );
  }

  public pickUpNear(
    deviceId: string,
    px: number,
    py: number,
    maxCapacity: number,
    radius = 68
  ): { corpse: Corpse; freedBedCell: GridPos | null } | null {
    if (this.getCarriedCount(deviceId) >= maxCapacity) return null;

    let best: Corpse | null = null;
    let bestDist = Infinity;
    for (const c of this.corpses) {
      if (c.carriedByDeviceId !== null) continue;
      const d = Math.hypot(c.x - px, c.y - py);
      if (d <= radius && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }

    if (!best) return null;
    best.carriedByDeviceId = deviceId;
    const freedBedCell = best.bedCell;
    best.bedCell = null;
    return { corpse: best, freedBedCell };
  }

  public disposeCarried(deviceId: string): Corpse[] {
    const disposed: Corpse[] = [];
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      const c = this.corpses[i]!;
      if (c.carriedByDeviceId === deviceId) {
        disposed.push(c);
        this.corpses.splice(i, 1);
      }
    }
    return disposed;
  }

  public tick(dt: number): void {
    const safeDt = Math.max(0, dt);
    for (const c of this.corpses) {
      if (c.carriedByDeviceId === null) {
        c.ageSec += safeDt;
      }
    }
  }
}
