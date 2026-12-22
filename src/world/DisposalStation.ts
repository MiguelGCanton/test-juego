import type { GridPos } from '../levels/LevelLoader';
import type { LevelTheme } from '../levels/types';
import type { Interactable, InteractionContext } from './Interactable';
import type { VisualState, VisualStateProvider } from './VisualState';

export type DisposalMode = 'crematorium' | 'airlock' | 'lava';

export function getDisposalModeForTheme(theme: LevelTheme): DisposalMode {
  if (theme === 'espacio') return 'airlock';
  if (theme === 'volcan') return 'lava';
  return 'crematorium';
}

export function getDisposalLabel(mode: DisposalMode): string {
  if (mode === 'airlock') return 'Ventana al Espacio';
  if (mode === 'lava') return 'Fosa de Lava';
  return 'Crematorio';
}

/**
 * Estación 'W' para desechar cadáveres (Crematorio, Ventana al Espacio o Fosa de Lava).
 */
export class DisposalStation implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'W';
  public readonly mode: DisposalMode;

  private activeFlashSec = 0;
  private readonly onDisposeFn: (deviceId: string, cell: GridPos, mode: DisposalMode) => number;
  private readonly getCarriedCountFn: (deviceId: string) => number;

  constructor(
    cell: GridPos,
    mode: DisposalMode,
    getCarriedCountFn: (deviceId: string) => number,
    onDisposeFn: (deviceId: string, cell: GridPos, mode: DisposalMode) => number
  ) {
    this.cell = cell;
    this.mode = mode;
    this.getCarriedCountFn = getCarriedCountFn;
    this.onDisposeFn = onDisposeFn;
  }

  public update(dt: number): void {
    if (this.activeFlashSec > 0) {
      this.activeFlashSec = Math.max(0, this.activeFlashSec - dt);
    }
  }

  public onGrab(ctx: InteractionContext): boolean {
    return this.tryDispose(ctx);
  }

  public onUseStart(ctx: InteractionContext): void {
    this.tryDispose(ctx);
  }

  private tryDispose(ctx: InteractionContext): boolean {
    const count = this.onDisposeFn(ctx.player.slot.deviceId, this.cell, this.mode);
    if (count > 0) {
      this.activeFlashSec = 0.9;
      return true;
    }
    return false;
  }

  public canInteract(ctx: InteractionContext): boolean {
    return this.getCarriedCountFn(ctx.player.slot.deviceId) > 0;
  }

  public getVisualState(): VisualState {
    return {
      variant: this.activeFlashSec > 0 ? 'activa' : this.mode,
      activity: this.activeFlashSec > 0 ? 'working' : 'idle',
      progress: null,
      badge: null,
    };
  }
}
