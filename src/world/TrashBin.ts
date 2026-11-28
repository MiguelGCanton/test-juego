import type { GridPos } from '../levels/LevelLoader';
import type { Interactable, InteractionContext } from './Interactable';
import type { VisualState, VisualStateProvider } from './VisualState';

/**
 * Contenedor de residuos 'Z' (MEC-09): destruye cualquier ítem excepto el desfibrilador.
 */
export class TrashBin implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'Z';
  private openTimer = 0;

  constructor(cell: GridPos) {
    this.cell = cell;
  }

  public tick(dt: number): void {
    if (this.openTimer > 0) {
      this.openTimer = Math.max(0, this.openTimer - dt);
    }
  }

  public onGrab(ctx: InteractionContext): boolean {
    if (!ctx.player.hasItem()) return false;
    if (ctx.player.carriedItem?.type === 'desfibrilador') {
      return false;
    }
    const dropped = ctx.player.drop();
    if (!dropped) return false;
    this.openTimer = 0.3;
    return true;
  }

  public canInteract(ctx: InteractionContext): boolean {
    return ctx.player.hasItem() && ctx.player.carriedItem?.type !== 'desfibrilador';
  }

  public getVisualState(): VisualState {
    return {
      variant: this.openTimer > 0 ? 'abierto' : 'base',
      activity: this.openTimer > 0 ? 'working' : 'idle',
      item: null,
      progress: null,
      badge: null,
    };
  }
}
