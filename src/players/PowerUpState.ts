import type { CrazyConfig } from '../config/crazy';

export type PowerUpKind = 'turbo' | 'magnet' | 'fast_hands' | 'swap';

/**
 * Estado puro de habilidades activas de un jugador (MEC-11, T-84).
 */
export class PowerUpState {
  public active: PowerUpKind | null = null;
  public remainingSec = 0;
  public maxSec = 0;
  private readonly cfg: CrazyConfig['powerup'];

  constructor(cfg: CrazyConfig['powerup']) {
    this.cfg = cfg;
  }

  public activate(kind: PowerUpKind): void {
    this.active = kind;
    if (kind === 'turbo') this.maxSec = this.cfg.turbo.durationSec;
    else if (kind === 'magnet') this.maxSec = this.cfg.magnet.durationSec;
    else if (kind === 'fast_hands') this.maxSec = this.cfg.fastHands.durationSec;
    else this.maxSec = 15;
    this.remainingSec = this.maxSec;
  }

  public tick(dt: number): void {
    if (!this.active) return;
    this.remainingSec = Math.max(0, this.remainingSec - Math.max(0, dt));
    if (this.remainingSec === 0) {
      this.active = null;
      this.maxSec = 0;
    }
  }

  public getSpeedMultiplier(): number {
    return this.active === 'turbo' ? this.cfg.turbo.speedMultiplier : 1;
  }

  public isDashCooldownIgnored(): boolean {
    return this.active === 'turbo';
  }

  public getReachCells(): number {
    return this.active === 'magnet' ? this.cfg.magnet.rangeCells : 1;
  }

  public getProcessMultiplier(): number {
    return this.active === 'fast_hands' ? this.cfg.fastHands.multiplier : 1;
  }

  public consumeSwap(): boolean {
    if (this.active !== 'swap') return false;
    this.active = null;
    this.remainingSec = 0;
    this.maxSec = 0;
    return true;
  }
}
