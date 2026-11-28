import type { GridPos } from '../levels/LevelLoader';
import { Counter } from './Counter';
import type { VisualState } from './VisualState';

/**
 * Nevera 'H' (MEC-09): encimera de 1 ítem con deterioro ×0.
 * Sin `decay.items` se comporta visualmente como una encimera normal.
 */
export class Fridge extends Counter {
  public readonly isFrostEnabled: boolean;

  constructor(cell: GridPos, isFrostEnabled = true) {
    super(cell, 'H');
    this.isFrostEnabled = isFrostEnabled;
  }

  public override getVisualState(): VisualState {
    const base = super.getVisualState();
    return {
      ...base,
      variant: this.hasItem() && this.isFrostEnabled ? 'escarcha' : 'base',
    };
  }
}
