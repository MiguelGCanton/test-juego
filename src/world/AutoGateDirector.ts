import type { AutoGateSpec } from '../levels/types';

export interface AutoGateState {
  id: string;
  isOpen: boolean;
  isWarning: boolean;
  justClosed: boolean;
  justOpened: boolean;
}

interface GateRuntime {
  spec: AutoGateSpec;
  isOpen: boolean;
  timer: number;
  deferredClose: boolean;
}

/**
 * Director puro de puertas automáticas `|` (MEC-10, T-78).
 */
export class AutoGateDirector {
  private readonly gates: GateRuntime[];

  constructor(specs: readonly AutoGateSpec[]) {
    this.gates = specs.map((spec) => ({
      spec,
      isOpen: spec.startOpen ?? true,
      timer: 0,
      deferredClose: false,
    }));
  }

  public getStates(): readonly AutoGateState[] {
    return this.gates.map((g) => {
      const duration = g.isOpen ? g.spec.openSec : g.spec.closedSec;
      const remaining = Math.max(0, duration - g.timer);
      return {
        id: g.spec.id,
        isOpen: g.isOpen,
        isWarning: g.isOpen && remaining <= g.spec.warnSec,
        justClosed: false,
        justOpened: false,
      };
    });
  }

  public update(
    dt: number,
    canCloseGate: (spec: AutoGateSpec) => boolean = () => true,
  ): readonly AutoGateState[] {
    const out: AutoGateState[] = [];

    for (const g of this.gates) {
      g.timer += Math.max(0, dt);
      let justClosed = false;
      let justOpened = false;

      if (g.isOpen) {
        if (g.timer >= g.spec.openSec || g.deferredClose) {
          if (canCloseGate(g.spec)) {
            g.isOpen = false;
            g.timer = 0;
            g.deferredClose = false;
            justClosed = true;
          } else {
            g.deferredClose = true;
          }
        }
      } else if (g.timer >= g.spec.closedSec) {
        g.isOpen = true;
        g.timer = 0;
        justOpened = true;
      }

      const duration = g.isOpen ? g.spec.openSec : g.spec.closedSec;
      const remaining = Math.max(0, duration - g.timer);
      out.push({
        id: g.spec.id,
        isOpen: g.isOpen,
        isWarning: g.isOpen && (remaining <= g.spec.warnSec || g.deferredClose),
        justClosed,
        justOpened,
      });
    }

    return out;
  }
}
