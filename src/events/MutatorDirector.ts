import type { CrazyConfig } from '../config/crazy';

export type MutatorKind = 'wax_floor' | 'rush_hour' | 'shift_swap';

const MUTATOR_KINDS: readonly MutatorKind[] = ['wax_floor', 'rush_hour', 'shift_swap'];

/**
 * Director puro de turnos locos / mutadores globales (MEC-11, T-85).
 */
export class MutatorDirector {
  public active: MutatorKind | null = null;
  public remainingSec = 0;
  private cooldownSec: number;
  private readonly cfg: CrazyConfig['mutator'];
  private readonly rng: () => number;

  constructor(cfg: CrazyConfig['mutator'], rng: () => number = Math.random) {
    this.cfg = cfg;
    this.rng = rng;
    this.cooldownSec = this.nextInterval();
  }

  private nextInterval(): number {
    const [minS, maxS] = this.cfg.intervalSec;
    return minS + this.rng() * Math.max(0, maxS - minS);
  }

  public update(dt: number): { started: MutatorKind | null; ended: MutatorKind | null } {
    let started: MutatorKind | null = null;
    let ended: MutatorKind | null = null;

    if (this.active) {
      this.remainingSec -= Math.max(0, dt);
      if (this.remainingSec <= 0) {
        ended = this.active;
        this.active = null;
        this.remainingSec = 0;
        this.cooldownSec = this.nextInterval();
      }
      return { started, ended };
    }

    this.cooldownSec -= Math.max(0, dt);
    if (this.cooldownSec <= 0) {
      const picked = MUTATOR_KINDS[Math.floor(this.rng() * MUTATOR_KINDS.length)]!;
      started = picked;
      if (picked === 'shift_swap') {
        // Cambio de turno es instantáneo
        this.cooldownSec = this.nextInterval();
      } else {
        this.active = picked;
        this.remainingSec = this.cfg.durationSec;
      }
    }

    return { started, ended };
  }
}
