import { CONFIG, parseFlagQueryToOverrides } from './AppConfig';
import type { ConfigKey } from './configSchema';

export type FeatureId =
  | 'npcs'
  | 'npcs.becario'
  | 'npcs.visitante'
  | 'decay'
  | 'decay.items'
  | 'decay.beds'
  | 'decay.spills'
  | 'movingStage'
  | 'movingStage.conveyors'
  | 'movingStage.platforms'
  | 'movingStage.gates'
  | 'crazy'
  | 'crazy.throw'
  | 'crazy.powerups'
  | 'crazy.mutators'
  | 'teleporters'
  | 'combo'
  | 'orderCards'
  | 'mods'
  | 'mods.endless'
  | 'mods.practice'
  | 'mods.gadgets'
  | 'mods.wind';

export interface FeatureMeta {
  readonly id: FeatureId;
  readonly configKey: ConfigKey;
  readonly parent?: FeatureId;
  readonly phase: number;
  readonly label: string;
}

export const FEATURE_CATALOG: readonly FeatureMeta[] = [
  { id: 'npcs', configKey: 'feature.npcs.enabled', phase: 9, label: 'NPC torpes (todos)' },
  { id: 'npcs.becario', configKey: 'feature.npcs.becario.enabled', parent: 'npcs', phase: 9, label: 'Becario' },
  { id: 'npcs.visitante', configKey: 'feature.npcs.visitante.enabled', parent: 'npcs', phase: 9, label: 'Visitante' },
  { id: 'decay', configKey: 'feature.decay.enabled', phase: 10, label: 'Deterioro con el tiempo (todo)' },
  { id: 'decay.items', configKey: 'feature.decay.items.enabled', parent: 'decay', phase: 10, label: 'Ítems perecederos' },
  { id: 'decay.beds', configKey: 'feature.decay.beds.enabled', parent: 'decay', phase: 10, label: 'Camas muy sucias' },
  { id: 'decay.spills', configKey: 'feature.decay.spills.enabled', parent: 'decay', phase: 10, label: 'Charcos que se extienden' },
  { id: 'movingStage', configKey: 'feature.moving-stage.enabled', phase: 11, label: 'Movimiento del escenario (todo)' },
  { id: 'movingStage.conveyors', configKey: 'feature.moving-stage.conveyors.enabled', parent: 'movingStage', phase: 11, label: 'Cintas transportadoras' },
  { id: 'movingStage.platforms', configKey: 'feature.moving-stage.platforms.enabled', parent: 'movingStage', phase: 11, label: 'Plataformas móviles y foso' },
  { id: 'movingStage.gates', configKey: 'feature.moving-stage.gates.enabled', parent: 'movingStage', phase: 11, label: 'Puertas automáticas' },
  { id: 'crazy', configKey: 'feature.crazy.enabled', phase: 12, label: 'Habilidades locas (todo)' },
  { id: 'crazy.throw', configKey: 'feature.crazy.throw.enabled', parent: 'crazy', phase: 12, label: 'Lanzar ítems' },
  { id: 'crazy.powerups', configKey: 'feature.crazy.powerups.enabled', parent: 'crazy', phase: 12, label: 'Máquina de cápsulas Y' },
  { id: 'crazy.mutators', configKey: 'feature.crazy.mutators.enabled', parent: 'crazy', phase: 12, label: 'Turnos locos / mutadores' },
  { id: 'teleporters', configKey: 'feature.teleporters.enabled', phase: 13, label: 'Portales teletransportadores O' },
  { id: 'combo', configKey: 'feature.combo.enabled', phase: 13, label: 'Combo por altas seguidas' },
  { id: 'orderCards', configKey: 'feature.order-cards.enabled', phase: 12, label: 'Tarjetas de pedido paso a paso' },
  { id: 'mods', configKey: 'feature.mods.enabled', phase: 14, label: 'Mods de Turno y Gadgets (todo)' },
  { id: 'mods.endless', configKey: 'feature.mods.endless.enabled', parent: 'mods', phase: 14, label: 'Modo Turno Infinito' },
  { id: 'mods.practice', configKey: 'feature.mods.practice.enabled', parent: 'mods', phase: 14, label: 'Modo Práctica' },
  { id: 'mods.gadgets', configKey: 'feature.mods.gadgets.enabled', parent: 'mods', phase: 14, label: 'Tubos neumáticos V y Botón Pánico S' },
  { id: 'mods.wind', configKey: 'feature.mods.wind.enabled', parent: 'mods', phase: 14, label: 'Ráfagas de viento e inversión cintas' },
];

export type FeatureFlagMap = Readonly<Record<FeatureId, boolean>>;

const BY_ID = new Map<FeatureId, FeatureMeta>(FEATURE_CATALOG.map((m) => [m.id, m]));
const BY_KEY = new Map<ConfigKey, FeatureMeta>(FEATURE_CATALOG.map((m) => [m.configKey, m]));

function kebabToFeatureId(rawId: string): FeatureId | null {
  if (BY_ID.has(rawId as FeatureId)) return rawId as FeatureId;
  const candidate = `feature.${rawId}.enabled` as ConfigKey;
  return BY_KEY.get(candidate)?.id ?? null;
}

export function parseFlagQuery(flagsParam: string): Partial<Record<FeatureId, boolean>> {
  const result: Partial<Record<FeatureId, boolean>> = {};
  const trimmed = flagsParam.trim();
  if (!trimmed) return result;

  for (const tokenRaw of trimmed.split(',')) {
    const token = tokenRaw.trim();
    if (!token) continue;
    if (token === 'all') {
      for (const meta of FEATURE_CATALOG) result[meta.id] = true;
      continue;
    }
    if (token === 'none') {
      for (const meta of FEATURE_CATALOG) result[meta.id] = false;
      continue;
    }
    const enabled = !token.startsWith('-');
    const idStr = enabled ? token : token.slice(1);
    const id = kebabToFeatureId(idStr);
    if (!id) {
      console.warn(`[features] Bandera desconocida en ?flags=: '${token}'`);
      continue;
    }
    result[id] = enabled;
  }
  return result;
}

/** Construye un mapa congelado de banderas a partir de `CONFIG.raw` (opcionalmente con overrides de URL). */
export function extractFeatureFlags(
  raw: Readonly<Record<ConfigKey, unknown>>,
  urlFlagsParam?: string | null,
): FeatureFlagMap {
  const map = {} as Record<FeatureId, boolean>;
  for (const meta of FEATURE_CATALOG) {
    map[meta.id] = Boolean(raw[meta.configKey]);
  }
  if (urlFlagsParam) {
    const overrides = parseFlagQueryToOverrides(urlFlagsParam);
    for (const [key, val] of overrides) {
      const meta = BY_KEY.get(key);
      if (meta) map[meta.id] = val;
    }
  }
  return Object.freeze(map);
}

/** Devuelve el estado efectivo de una bandera (propia ∧ padre). */
export function isEnabled(flags: FeatureFlagMap, id: FeatureId): boolean {
  const meta = BY_ID.get(id);
  if (!meta) return false;
  if (!flags[id]) return false;
  if (meta.parent) return isEnabled(flags, meta.parent);
  return true;
}

/** Devuelve el snapshot congelado actual desde `CONFIG`. */
export function getCurrentFeatureSnapshot(): FeatureFlagMap {
  if (!CONFIG) {
    const empty = {} as Record<FeatureId, boolean>;
    for (const meta of FEATURE_CATALOG) empty[meta.id] = false;
    return Object.freeze(empty);
  }
  return extractFeatureFlags(CONFIG.raw);
}
