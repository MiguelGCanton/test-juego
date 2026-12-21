import type { GridPos } from '../levels/LevelLoader';
import type { Interactable, InteractionContext } from './Interactable';
import type { VisualState, VisualStateProvider } from './VisualState';

/**
 * Botón de Pánico 'S' (MEC-13, T-97): congela paciencia y NPCs durante `freezeSec`.
 */
export class PanicButton implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'S';
  private readonly freezeSec: number;
  private readonly cooldownSec: number;
  private readonly onTrigger?: () => void;
  public activeFreezeSec = 0;
  public cooldownRemainingSec = 0;
  private holdSec = 0;

  constructor(cell: GridPos, freezeSec: number, cooldownSec: number, onTrigger?: () => void) {
    this.cell = cell;
    this.freezeSec = freezeSec;
    this.cooldownSec = cooldownSec;
    this.onTrigger = onTrigger;
  }

  public tick(dt: number): void {
    if (this.activeFreezeSec > 0) this.activeFreezeSec = Math.max(0, this.activeFreezeSec - dt);
    if (this.cooldownRemainingSec > 0) this.cooldownRemainingSec = Math.max(0, this.cooldownRemainingSec - dt);
  }

  public onUseHold(_ctx: InteractionContext, deltaSec: number): void {
    if (this.cooldownRemainingSec > 0) return;
    this.holdSec += deltaSec;
    if (this.holdSec >= 0.3) {
      this.holdSec = 0;
      this.activeFreezeSec = this.freezeSec;
      this.cooldownRemainingSec = this.cooldownSec;
      this.onTrigger?.();
    }
  }

  public onUseEnd(_ctx: InteractionContext): void {
    this.holdSec = 0;
  }

  public canInteract(_ctx: InteractionContext): boolean {
    return this.cooldownRemainingSec <= 0;
  }

  public getVisualState(): VisualState {
    if (this.cooldownRemainingSec > 0) {
      return {
        variant: 'cooldown',
        activity: 'paused',
        progress: { value: 1 - this.cooldownRemainingSec / this.cooldownSec, kind: 'carga' },
        badge: null,
      };
    }
    return {
      variant: 'base',
      activity: this.holdSec > 0 ? 'working' : 'idle',
      progress: this.holdSec > 0 ? { value: this.holdSec / 0.3, kind: 'carga' } : null,
      badge: 'bolt',
    };
  }
}
