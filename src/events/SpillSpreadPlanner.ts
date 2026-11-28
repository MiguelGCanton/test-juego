import type { DecayConfig } from '../config/decay';
import type { GridPos } from '../levels/LevelLoader';

interface SourceEntry {
  key: string;
  cell: GridPos;
  ageSec: number;
  totalCells: number;
}

const CARDINAL_NESO: readonly GridPos[] = [
  { col: 0, row: -1 }, // N
  { col: 1, row: 0 },  // E
  { col: 0, row: 1 },  // S
  { col: -1, row: 0 }, // O
];

export function cellKey(cell: GridPos): string {
  return `${cell.col},${cell.row}`;
}

/**
 * Planificador puro de crecimiento y extensión de charcos (MEC-09, T-72).
 * Los charcos derivados no se extienden a su vez; fregar el foco no limpia derivados.
 */
export class SpillSpreadPlanner {
  private readonly cfg: DecayConfig;
  private readonly sources = new Map<string, SourceEntry>();
  private readonly derived = new Set<string>();

  constructor(cfg: DecayConfig) {
    this.cfg = cfg;
  }

  public registerSource(cell: GridPos): void {
    const key = cellKey(cell);
    if (this.sources.has(key) || this.derived.has(key)) return;
    this.sources.set(key, { key, cell, ageSec: 0, totalCells: 1 });
  }

  public removeSpill(cell: GridPos): void {
    const key = cellKey(cell);
    this.sources.delete(key);
    this.derived.delete(key);
  }

  public isDerived(cell: GridPos): boolean {
    return this.derived.has(cellKey(cell));
  }

  public tick(
    dt: number,
    canOccupyCell: (cell: GridPos) => boolean,
  ): { scales: Map<string, number>; newSpills: { cell: GridPos; sourceKey: string }[] } {
    const scales = new Map<string, number>();
    const newSpills: { cell: GridPos; sourceKey: string }[] = [];
    const { scaleStart, spreadAfterSec, maxCellsPerSource } = this.cfg.spill;

    for (const src of this.sources.values()) {
      src.ageSec += Math.max(0, dt);
      const ratio = Math.min(1, src.ageSec / Math.max(0.01, spreadAfterSec));
      scales.set(src.key, scaleStart + (1 - scaleStart) * ratio);

      if (src.ageSec >= spreadAfterSec && src.totalCells < maxCellsPerSource) {
        for (const d of CARDINAL_NESO) {
          const cand: GridPos = { col: src.cell.col + d.col, row: src.cell.row + d.row };
          const cKey = cellKey(cand);
          if (!this.sources.has(cKey) && !this.derived.has(cKey) && canOccupyCell(cand)) {
            this.derived.add(cKey);
            src.totalCells += 1;
            src.ageSec = 0;
            newSpills.push({ cell: cand, sourceKey: src.key });
            break;
          }
        }
      }
    }

    return { scales, newSpills };
  }
}
