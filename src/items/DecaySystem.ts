import type { DecayConfig } from '../config/decay';
import {
  createFreshness,
  getStage,
  isPerishable,
  spoiledInto,
  tickFreshness,
  type FreshnessStage,
} from './Freshness';
import { Item } from './Item';

export type ContainerKind = 'hands' | 'counter' | 'fridge';

export interface DecaySlot {
  containerKind: ContainerKind;
  getItem(): Item | null;
  setItem(item: Item): void;
}

export interface DecayCallbacks {
  onStageChanged?(item: Item, stage: FreshnessStage): void;
  onSpoiled?(oldItem: Item, newItem: Item): void;
}

/**
 * Sistema puro de deterioro de ítems (MEC-09, sin Phaser).
 */
export class DecaySystem {
  private readonly cfg: DecayConfig;
  private readonly playerCount: number;
  private readonly callbacks: DecayCallbacks;

  constructor(cfg: DecayConfig, playerCount = 2, callbacks: DecayCallbacks = {}) {
    this.cfg = cfg;
    this.playerCount = playerCount;
    this.callbacks = callbacks;
  }

  public getMultiplier(kind: ContainerKind): number {
    if (kind === 'fridge') return this.cfg.multiplier.fridge;
    if (kind === 'hands') return this.cfg.multiplier.hands;
    return this.cfg.multiplier.counter;
  }

  public tick(dt: number, slots: readonly DecaySlot[]): void {
    for (const slot of slots) {
      const item = slot.getItem();
      if (!item || !isPerishable(item.type)) continue;

      if (!item.freshness) {
        item.freshness = createFreshness(item.type, this.cfg, this.playerCount);
      }
      if (!item.freshness) continue;

      const prevStage = getStage(item.freshness, this.cfg);
      const mult = this.getMultiplier(slot.containerKind);
      item.freshness = tickFreshness(item.freshness, dt, mult);
      const nextStage = getStage(item.freshness, this.cfg);

      if (nextStage === 'estropeado') {
        const nextType = spoiledInto(item.type);
        if (nextType) {
          const spoiled = new Item(nextType);
          slot.setItem(spoiled);
          this.callbacks.onSpoiled?.(item, spoiled);
        }
      } else if (prevStage !== nextStage) {
        this.callbacks.onStageChanged?.(item, nextStage);
      }
    }
  }
}
