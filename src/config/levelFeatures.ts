import type { DecaySpec, LevelData, NpcSpec } from '../levels/types';
import { isEnabled, type FeatureFlagMap } from './features';
import { getNpcConfig, type NpcConfig } from './npcs';

export interface ResolvedLevelFeatures {
  readonly npcs: readonly NpcSpec[];
  readonly decay: DecaySpec | null;
  readonly movingStage: {
    readonly conveyors: boolean;
    readonly platforms: boolean;
    readonly gates: boolean;
  };
}

/**
 * Punto único de lectura de banderas por nivel.
 * Efectiva = bandera ∧ padre ∧ el nivel lo declara, con escalado por jugadores.
 */
export function resolveLevelFeatures(
  level: LevelData,
  flags: FeatureFlagMap,
  playerCount: number,
  npcCfg: NpcConfig = getNpcConfig(),
): ResolvedLevelFeatures {
  let npcs: NpcSpec[] = [];
  if (isEnabled(flags, 'npcs') && level.npcs?.length) {
    let filtered = level.npcs.filter((spec) => {
      if (spec.kind === 'becario') return isEnabled(flags, 'npcs.becario');
      if (spec.kind === 'visitante') return isEnabled(flags, 'npcs.visitante');
      return false;
    });

    if (filtered.length > 0) {
      let intervalFactor = 1;
      if (playerCount <= 1) {
        filtered = [filtered[0]!];
        intervalFactor = npcCfg.scaling.soloIntervalFactor;
      } else if (playerCount >= 3) {
        intervalFactor = npcCfg.scaling.crowdIntervalFactor;
      }

      npcs = filtered.map((spec) => ({
        kind: spec.kind,
        enterAtSec: spec.enterAtSec,
        actionEverySec: [
          spec.actionEverySec[0] * intervalFactor,
          spec.actionEverySec[1] * intervalFactor,
        ] as const,
      }));
    }
  }

  let decay: DecaySpec | null = null;
  if (isEnabled(flags, 'decay') && level.decay) {
    const items = level.decay.items && isEnabled(flags, 'decay.items');
    const dirtyBeds = level.decay.dirtyBeds && isEnabled(flags, 'decay.beds');
    const spillSpread = level.decay.spillSpread && isEnabled(flags, 'decay.spills');
    if (items || dirtyBeds || spillSpread) {
      decay = { items, dirtyBeds, spillSpread };
    }
  }

  const movingParent = isEnabled(flags, 'movingStage');
  const movingStage = {
    conveyors: movingParent && isEnabled(flags, 'movingStage.conveyors'),
    platforms: movingParent && isEnabled(flags, 'movingStage.platforms'),
    gates: movingParent && isEnabled(flags, 'movingStage.gates'),
  };

  return { npcs, decay, movingStage };
}
