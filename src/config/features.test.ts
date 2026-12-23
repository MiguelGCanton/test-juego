import { describe, expect, it, vi } from 'vitest';
import { FeatureStore, type StorageLike } from '../core/FeatureStore';
import basePropertiesText from './application.properties?raw';
import { loadConfig } from './AppConfig';
import { extractFeatureFlags, isEnabled, parseFlagQuery } from './features';

function createFakeStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
    removeItem: (k) => {
      data.delete(k);
    },
  };
}

describe('features', () => {
  it('aplica jerarquía padre ∧ hijo', () => {
    const cfg = loadConfig({ base: basePropertiesText, profile: 'feature.npcs.enabled=false' });
    const flags = extractFeatureFlags(cfg.raw);
    expect(isEnabled(flags, 'npcs')).toBe(false);
    expect(isEnabled(flags, 'npcs.becario')).toBe(false);

    const withParent = extractFeatureFlags(cfg.raw, 'npcs,-npcs.visitante');
    expect(isEnabled(withParent, 'npcs')).toBe(true);
    expect(isEnabled(withParent, 'npcs.becario')).toBe(true);
    expect(isEnabled(withParent, 'npcs.visitante')).toBe(false);
  });

  it('parseFlagQuery soporta all, none, prefijos - e ignora desconocidos con warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const parsed = parseFlagQuery('all,-decay.beds,desconocida');
    expect(parsed.npcs).toBe(true);
    expect(parsed['decay.beds']).toBe(false);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();

    const none = parseFlagQuery('none,movingStage');
    expect(none.npcs).toBe(false);
    expect(none.movingStage).toBe(true);
  });

  it('FeatureStore persiste solo claves feature.* y respeta prioridad URL > storage > perfil > base', () => {
    const storage = createFakeStorage();
    const store = new FeatureStore(storage);
    store.setFeature('npcs', true);
    store.setFeature('npcs.visitante', false);
    expect(store.load()).toEqual({
      'feature.npcs.enabled': true,
      'feature.npcs.visitante.enabled': false,
    });

    const cfg = loadConfig({
      base: basePropertiesText,
      profile: 'feature.npcs.enabled=false\nfeature.decay.enabled=true',
      stored: store.load(),
      query: '?flags=-decay',
    });
    const flags = extractFeatureFlags(cfg.raw);
    expect(isEnabled(flags, 'npcs')).toBe(true);
    expect(isEnabled(flags, 'npcs.visitante')).toBe(false);
    expect(isEnabled(flags, 'decay')).toBe(false);

    store.clear();
    expect(store.load()).toEqual({});
  });
});
