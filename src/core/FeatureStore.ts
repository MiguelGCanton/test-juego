import type { ConfigKey } from '../config/configSchema';
import { FEATURE_CATALOG, type FeatureId } from '../config/features';

export const FEATURE_STORE_KEY = 'codigo-caos:flags';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const VALID_KEYS = new Set<string>(FEATURE_CATALOG.map((m) => m.configKey));
const ID_TO_KEY = new Map<FeatureId, ConfigKey>(FEATURE_CATALOG.map((m) => [m.id, m.configKey]));

/** Persistencia de banderas `feature.*` en `localStorage` (o `StorageLike` en tests). */
export class FeatureStore {
  private readonly storage: StorageLike | null;

  constructor(storage?: StorageLike | null) {
    if (storage !== undefined) {
      this.storage = storage;
    } else if (typeof window !== 'undefined' && window.localStorage) {
      this.storage = window.localStorage;
    } else {
      this.storage = null;
    }
  }

  load(): Partial<Record<ConfigKey, boolean>> {
    if (!this.storage) return {};
    try {
      const raw = this.storage.getItem(FEATURE_STORE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== 'object') return {};
      const clean: Partial<Record<ConfigKey, boolean>> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (VALID_KEYS.has(k) && typeof v === 'boolean') {
          clean[k as ConfigKey] = v;
        }
      }
      return clean;
    } catch {
      return {};
    }
  }

  save(overrides: Partial<Record<ConfigKey, boolean>>): void {
    if (!this.storage) return;
    const clean: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(overrides)) {
      if (VALID_KEYS.has(k) && typeof v === 'boolean') {
        clean[k] = v;
      }
    }
    this.storage.setItem(FEATURE_STORE_KEY, JSON.stringify(clean));
  }

  setFeature(id: FeatureId, enabled: boolean): void {
    const key = ID_TO_KEY.get(id);
    if (!key) return;
    const current = this.load();
    current[key] = enabled;
    this.save(current);
  }

  clear(): void {
    this.storage?.removeItem(FEATURE_STORE_KEY);
  }
}
