import type { GridPos } from '../levels/LevelLoader';
import type { PowerUpKind } from '../players/PowerUpState';
import type { Interactable, InteractionContext } from './Interactable';
import type { VisualState, VisualStateProvider } from './VisualState';

const POWERUP_LIST: readonly PowerUpKind[] = ['turbo', 'magnet', 'fast_hands', 'swap'];

/**
 * Máquina de cápsulas locas 'Y' (MEC-11, T-84).
 * Si `enabled` es false, queda inactiva.
 */
export class PowerUpDispenser implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'Y';
  public readonly enabled: boolean;
  private readonly cooldownSec: number;
  private readonly rng: () => number;
  private readonly onPickUpPowerUp?: (playerId: string, kind: PowerUpKind) => void;
  private timerSec = 0;
  public readyPowerUp: PowerUpKind | null = null;

  constructor(
    cell: GridPos,
    enabled: boolean,
    cooldownSec: number,
    onPickUpPowerUp?: (playerId: string, kind: PowerUpKind) => void,
    rng: () => number = Math.random,
  ) {
    this.cell = cell;
    this.enabled = enabled;
    this.cooldownSec = cooldownSec;
    this.onPickUpPowerUp = onPickUpPowerUp;
    this.rng = rng;
    if (enabled) {
      this.readyPowerUp = this.pickRandom();
    }
  }

  private pickRandom(): PowerUpKind {
    return POWERUP_LIST[Math.floor(this.rng() * POWERUP_LIST.length)]!;
  }

  public tick(dt: number): void {
    if (!this.enabled || this.readyPowerUp) return;
    this.timerSec += Math.max(0, dt);
    if (this.timerSec >= this.cooldownSec) {
      this.timerSec = 0;
      this.readyPowerUp = this.pickRandom();
    }
  }

  public onGrab(ctx: InteractionContext): boolean {
    if (!this.enabled || !this.readyPowerUp) return false;
    const picked = this.readyPowerUp;
    this.readyPowerUp = null;
    this.timerSec = 0;
    this.onPickUpPowerUp?.(ctx.player.slot.deviceId, picked);
    return true;
  }

  public canInteract(_ctx: InteractionContext): boolean {
    return this.enabled && this.readyPowerUp !== null;
  }

  public getVisualState(): VisualState {
    if (!this.enabled) {
      return { variant: 'base', activity: 'disabled', progress: null, badge: null };
    }
    if (this.readyPowerUp) {
      return { variant: 'listo', activity: 'done', progress: null, badge: 'check' };
    }
    return {
      variant: 'base',
      activity: 'working',
      progress: { value: this.timerSec / Math.max(0.01, this.cooldownSec), kind: 'carga' },
      badge: null,
    };
  }
}
