import { UPGRADE_CATALOG, type UpgradeDefinition, type UpgradeId } from './UpgradeCatalog';

export interface SurvivorSnapshot {
  level: number;
  xp: number;
  xpToNext: number;
  nextDraftInSec: number;
  maxCorpseCarry: number;
  ranks: Record<string, number>;
}

/**
 * Progresión estilo Vampire Survivors: barra de XP, subidas de nivel,
 * borradores periódicos de 3 mejoras y acumulación de modificadores locos.
 */
export class SurvivorProgression {
  public level = 1;
  public xp = 0;
  public xpToNext = 90;
  public pendingDrafts = 0;
  public elapsedSec = 0;

  private readonly timedDraftIntervalSec: number;
  private timedDraftAccumulator = 0;
  private autoHealAccumulator = 0;
  private readonly ranks = new Map<UpgradeId, number>();

  constructor(timedDraftIntervalSec = 35) {
    this.timedDraftIntervalSec = timedDraftIntervalSec;
  }

  public getRank(id: UpgradeId): number {
    return this.ranks.get(id) ?? 0;
  }

  public addXp(baseAmount: number): boolean {
    if (baseAmount <= 0) return false;
    const xpMult = 1 + this.getRank('magnet') * 0.25;
    this.xp += Math.round(baseAmount * xpMult);

    let leveledUp = false;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.round(this.xpToNext * 1.32);
      this.pendingDrafts += 1;
      leveledUp = true;
    }
    return leveledUp;
  }

  public tick(dt: number): { triggerTimedDraft: boolean; triggerAutoHeal: boolean } {
    const safeDt = Math.max(0, dt);
    this.elapsedSec += safeDt;

    let triggerTimedDraft = false;
    this.timedDraftAccumulator += safeDt;
    if (this.timedDraftAccumulator >= this.timedDraftIntervalSec) {
      this.timedDraftAccumulator -= this.timedDraftIntervalSec;
      this.pendingDrafts += 1;
      triggerTimedDraft = true;
    }

    let triggerAutoHeal = false;
    if (this.getRank('autoHeal') > 0) {
      this.autoHealAccumulator += safeDt;
      if (this.autoHealAccumulator >= 10) {
        this.autoHealAccumulator -= 10;
        triggerAutoHeal = true;
      }
    }

    return { triggerTimedDraft, triggerAutoHeal };
  }

  public rollChoices(count = 3, rng: () => number = Math.random): UpgradeDefinition[] {
    const available = UPGRADE_CATALOG.filter((u) => this.getRank(u.id) < u.maxLevel);
    const pool = [...available];
    const picked: UpgradeDefinition[] = [];

    while (picked.length < count && pool.length > 0) {
      const idx = Math.floor(rng() * pool.length);
      picked.push(pool.splice(idx, 1)[0]!);
    }
    return picked;
  }

  public applyUpgrade(id: UpgradeId): number {
    const def = UPGRADE_CATALOG.find((u) => u.id === id);
    const current = this.getRank(id);
    const next = def ? Math.min(def.maxLevel, current + 1) : current + 1;
    this.ranks.set(id, next);
    if (this.pendingDrafts > 0) {
      this.pendingDrafts -= 1;
    }
    return next;
  }

  public getSpeedMultiplier(): number {
    return 1 + this.getRank('speed') * 0.18;
  }

  public getCraftSpeedMultiplier(): number {
    return 1 + this.getRank('craftSpeed') * 0.3;
  }

  public getMaxCorpseCarry(): number {
    return 1 + this.getRank('corpseCapacity');
  }

  public getPatienceDrainMultiplier(): number {
    return Math.max(0.25, 1 - this.getRank('patienceAura') * 0.18);
  }

  public getCleanSpeedMultiplier(): number {
    return 1 + this.getRank('cleanBoost') * 0.85;
  }

  public isSlipImmune(): boolean {
    return this.getRank('cleanBoost') >= 1;
  }

  public getMagnetRadius(): number {
    const r = this.getRank('magnet');
    return r > 0 ? 115 + r * 45 : 0;
  }

  public getAutoHealPercent(): number {
    return this.getRank('autoHeal') * 0.16;
  }

  public getDisposalBonus(): { points: number; xp: number } {
    const r = this.getRank('disposalBonus');
    return {
      points: r * 120,
      xp: r * 35,
    };
  }

  public getStretcherSpeedMultiplier(): number {
    return 1 + this.getRank('npcRepel') * 0.25;
  }

  public hasNpcRepel(): boolean {
    return this.getRank('npcRepel') >= 1;
  }

  public getReviveChance(): number {
    return Math.min(0.85, this.getRank('reviveChance') * 0.22);
  }

  public getSnapshot(): SurvivorSnapshot {
    const ranksObj: Record<string, number> = {};
    for (const [k, v] of this.ranks.entries()) {
      ranksObj[k] = v;
    }
    return {
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      nextDraftInSec: Math.max(0, Math.ceil(this.timedDraftIntervalSec - this.timedDraftAccumulator)),
      maxCorpseCarry: this.getMaxCorpseCarry(),
      ranks: ranksObj,
    };
  }
}
