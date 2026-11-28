import type { CellChange, MapPhaseSpec } from '../levels/types';

export type MapPhaseStatus = 'pending' | 'warning' | 'applied' | 'deferred';

export interface MapPhaseEvent {
  phase: MapPhaseSpec;
  type: 'warning' | 'apply' | 'deferred';
  changes: readonly CellChange[];
}

export class MapPhaseDirector {
  public elapsedSec = 0;
  private readonly phases: readonly MapPhaseSpec[];
  private readonly warned = new Set<string>();
  private readonly applied = new Set<string>();
  private readonly deferred = new Map<string, readonly CellChange[]>();
  private paused = false;

  constructor(phases: readonly MapPhaseSpec[] = []) {
    this.phases = [...phases].sort((a, b) => a.atSec - b.atSec);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public getStatus(id: string): MapPhaseStatus {
    if (this.applied.has(id)) return 'applied';
    if (this.deferred.has(id)) return 'deferred';
    if (this.warned.has(id)) return 'warning';
    return 'pending';
  }

  public update(deltaSec: number, canApply: (phase: MapPhaseSpec) => boolean = () => true): MapPhaseEvent[] {
    if (this.paused) return [];
    this.elapsedSec += Math.max(0, deltaSec);
    const events: MapPhaseEvent[] = [];
    for (const phase of this.phases) {
      if (!this.warned.has(phase.id) && this.elapsedSec >= phase.atSec - phase.warnSec) {
        this.warned.add(phase.id);
        events.push({ phase, type: 'warning', changes: phase.changes });
      }
      if (!this.applied.has(phase.id) && this.elapsedSec >= phase.atSec) {
        if (canApply(phase)) {
          this.applied.add(phase.id);
          this.deferred.delete(phase.id);
          events.push({ phase, type: 'apply', changes: phase.changes });
        } else {
          const wasDeferred = this.deferred.has(phase.id);
          this.deferred.set(phase.id, phase.changes);
          if (!wasDeferred) {
            events.push({ phase, type: 'deferred', changes: phase.changes });
          }
        }
      }
    }
    return events;
  }
}
