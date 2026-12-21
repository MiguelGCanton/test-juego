import type { Item } from '../items/Item';
import type { GridPos } from '../levels/LevelLoader';
import type { Interactable, InteractionContext } from './Interactable';
import type { VisualState, VisualStateProvider } from './VisualState';

/**
 * Tubo neumático 'V' (MEC-13, T-96): dispara ítems entre salas (rechaza desfibrilador).
 */
export class PneumaticTube implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'V';
  public readonly destination: GridPos;
  private readonly onSendItem: (item: Item, dest: GridPos) => void;
  private pulseTimer = 0;

  constructor(cell: GridPos, destination: GridPos, onSendItem: (item: Item, dest: GridPos) => void) {
    this.cell = cell;
    this.destination = destination;
    this.onSendItem = onSendItem;
  }

  public tick(dt: number): void {
    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - dt);
  }

  public onGrab(ctx: InteractionContext): boolean {
    if (!ctx.player.hasItem()) return false;
    if (ctx.player.carriedItem?.type === 'desfibrilador') return false;
    const item = ctx.player.drop();
    if (!item) return false;
    this.pulseTimer = 0.3;
    this.onSendItem(item, this.destination);
    return true;
  }

  public canInteract(ctx: InteractionContext): boolean {
    return ctx.player.hasItem() && ctx.player.carriedItem?.type !== 'desfibrilador';
  }

  public getVisualState(): VisualState {
    return {
      variant: 'base',
      activity: this.pulseTimer > 0 ? 'working' : 'idle',
      progress: null,
      badge: null,
    };
  }
}
