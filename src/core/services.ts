import type Phaser from 'phaser';
import { CONFIG_ERROR, loadConfig } from '../config/AppConfig';
import basePropertiesText from '../config/application.properties?raw';
import { REGISTRY_KEYS } from '../config/constants';
import {
  extractFeatureFlags,
  getCurrentFeatureSnapshot,
  type FeatureFlagMap,
} from '../config/features';
import { InputManager } from '../input/InputManager';
import { Roster } from '../players/Roster';
import { FeatureStore } from './FeatureStore';
import { SoundManager } from './SoundManager';

const PROFILE_FILES = import.meta.glob('../config/application-*.properties', {
  query: '?raw',
  eager: true,
  import: 'default',
}) as Record<string, string>;

function computeFreshFeatures(): FeatureFlagMap {
  if (CONFIG_ERROR) return getCurrentFeatureSnapshot();
  const mode = import.meta.env.MODE ?? 'production';
  const profilePath =
    mode === 'development'
      ? '../config/application-dev.properties'
      : mode === 'test'
        ? '../config/application-test.properties'
        : null;
  const profileText = profilePath ? PROFILE_FILES[profilePath] : undefined;
  const stored = new FeatureStore().load();
  const query = typeof window !== 'undefined' ? window.location.search : '';
  const cfg = loadConfig({
    base: basePropertiesText,
    profile: profileText,
    stored,
    query,
  });
  return extractFeatureFlags(cfg.raw);
}

/** Servicios globales compartidos por todas las escenas (registry de Phaser). */
export function initServices(game: Phaser.Game): void {
  game.registry.set(REGISTRY_KEYS.roster, new Roster());
  game.registry.set(REGISTRY_KEYS.input, new InputManager());
  game.registry.set(REGISTRY_KEYS.sound, new SoundManager());
  game.registry.set(REGISTRY_KEYS.features, getCurrentFeatureSnapshot());
}

export const getRoster = (scene: Phaser.Scene): Roster => scene.registry.get(REGISTRY_KEYS.roster) as Roster;
export const getInput = (scene: Phaser.Scene): InputManager => scene.registry.get(REGISTRY_KEYS.input) as InputManager;
export const getSound = (scene: Phaser.Scene): SoundManager => scene.registry.get(REGISTRY_KEYS.sound) as SoundManager;
export const getFeatures = (scene: Phaser.Scene): FeatureFlagMap =>
  (scene.registry.get(REGISTRY_KEYS.features) as FeatureFlagMap | undefined) ?? getCurrentFeatureSnapshot();

/** Recalcula y congela el snapshot de banderas (llamar al salir de Opciones o al iniciar nivel). */
export function refreshFeaturesSnapshot(scene: Phaser.Scene): FeatureFlagMap {
  const snapshot = computeFreshFeatures();
  scene.registry.set(REGISTRY_KEYS.features, snapshot);
  return snapshot;
}
