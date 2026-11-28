import { describe, expect, it } from 'vitest';
import { LEVEL_4 } from '../levels/nivel4';
import basePropertiesText from './application.properties?raw';
import { loadConfig } from './AppConfig';
import { extractFeatureFlags } from './features';
import { resolveLevelFeatures } from './levelFeatures';

describe('resolveLevelFeatures', () => {
  const cfg = loadConfig({ base: basePropertiesText });

  it('con banderas apagadas devuelve npcs vacío', () => {
    const flags = extractFeatureFlags(cfg.raw, 'none');
    expect(resolveLevelFeatures(LEVEL_4, flags, 2).npcs).toEqual([]);
  });

  it('filtra por sub-bandera de arquetipo', () => {
    const flags = extractFeatureFlags(cfg.raw, 'npcs,-npcs.visitante');
    const resolved = resolveLevelFeatures(LEVEL_4, flags, 2);
    expect(resolved.npcs.map((n) => n.kind)).toEqual(['becario']);
  });

  it('aplica escalado 1P (solo primer NPC e intervalo x1.3) y 3-4P (x0.85)', () => {
    const flags = extractFeatureFlags(cfg.raw, 'npcs');
    const solo = resolveLevelFeatures(LEVEL_4, flags, 1);
    expect(solo.npcs).toHaveLength(1);
    expect(solo.npcs[0]!.actionEverySec[0]).toBeCloseTo(10 * 1.3);

    const crowd = resolveLevelFeatures(LEVEL_4, flags, 4);
    expect(crowd.npcs).toHaveLength(2);
    expect(crowd.npcs[0]!.actionEverySec[0]).toBeCloseTo(10 * 0.85);
  });

  it('resuelve decay según bandera padre e hijos', () => {
    const levelWithDecay = {
      ...LEVEL_4,
      decay: { items: true, dirtyBeds: true, spillSpread: true },
    };

    expect(resolveLevelFeatures(levelWithDecay, extractFeatureFlags(cfg.raw, 'none'), 2).decay).toBeNull();
    expect(
      resolveLevelFeatures(levelWithDecay, extractFeatureFlags(cfg.raw, 'decay,-decay.beds,-decay.spills'), 2).decay,
    ).toEqual({ items: true, dirtyBeds: false, spillSpread: false });
    expect(
      resolveLevelFeatures(levelWithDecay, extractFeatureFlags(cfg.raw, 'decay,-decay.items,-decay.beds,-decay.spills'), 2)
        .decay,
    ).toBeNull();
  });
});
