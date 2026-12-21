import { CONFIG_SCHEMA, type AppConfig, type ConfigFieldSchema, type ConfigKey } from './configSchema';
import { parseProperties } from './properties';

export interface LoadConfigOptions {
  base: string;
  baseFileName?: string;
  profile?: string;
  profileFileName?: string;
  stored?: Readonly<Record<string, boolean | undefined>> | null;
  query?: string;
}

type RawValue = number | boolean | string | readonly number[];

function isKnownKey(key: string): key is ConfigKey {
  return Object.prototype.hasOwnProperty.call(CONFIG_SCHEMA, key);
}

function parseValue(raw: string, schema: ConfigFieldSchema, context: string): RawValue {
  if (schema.type === 'boolean') {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    throw new Error(`${context} · se esperaba boolean ('true' o 'false'), recibido '${raw}'`);
  }

  if (schema.type === 'number') {
    const num = Number(raw);
    if (raw === '' || Number.isNaN(num) || !Number.isFinite(num)) {
      throw new Error(`${context} · se esperaba número válido, recibido '${raw}'`);
    }
    if (schema.min !== undefined && num < schema.min) {
      throw new Error(`${context} · valor ${num} menor que mínimo ${schema.min}`);
    }
    if (schema.max !== undefined && num > schema.max) {
      throw new Error(`${context} · valor ${num} mayor que máximo ${schema.max}`);
    }
    return num;
  }

  if (schema.type === 'number[]') {
    if (!raw) throw new Error(`${context} · se esperaba lista de números separada por comas`);
    const parts = raw.split(',').map((p) => p.trim());
    const nums = parts.map((p) => {
      const n = Number(p);
      if (p === '' || Number.isNaN(n) || !Number.isFinite(n)) {
        throw new Error(`${context} · elemento inválido '${p}' en lista numérica`);
      }
      if (schema.min !== undefined && n < schema.min) {
        throw new Error(`${context} · elemento ${n} menor que mínimo ${schema.min}`);
      }
      if (schema.max !== undefined && n > schema.max) {
        throw new Error(`${context} · elemento ${n} mayor que máximo ${schema.max}`);
      }
      return n;
    });
    return Object.freeze(nums);
  }

  return raw;
}

/**
 * Mapeo de id corto de bandera (`npcs`, `npcs.becario`, `decay.items`...)
 * a clave completa `feature.<id>.enabled`.
 */
export function featureIdToConfigKey(id: string): ConfigKey | null {
  const candidate = `feature.${id}.enabled`;
  return isKnownKey(candidate) ? candidate : null;
}

export function parseFlagQueryToOverrides(flagsParam: string): Map<ConfigKey, boolean> {
  const result = new Map<ConfigKey, boolean>();
  const trimmed = flagsParam.trim();
  if (!trimmed) return result;

  const allFeatureKeys = (Object.keys(CONFIG_SCHEMA) as ConfigKey[]).filter((k) =>
    k.startsWith('feature.') && k.endsWith('.enabled'),
  );

  for (const tokenRaw of trimmed.split(',')) {
    const token = tokenRaw.trim();
    if (!token) continue;

    if (token === 'all') {
      for (const k of allFeatureKeys) result.set(k, true);
      continue;
    }
    if (token === 'none') {
      for (const k of allFeatureKeys) result.set(k, false);
      continue;
    }

    const enabled = !token.startsWith('-');
    const id = enabled ? token : token.slice(1);
    const key = featureIdToConfigKey(id);
    if (!key) {
      console.warn(`[AppConfig] Bandera desconocida en ?flags=: '${token}'`);
      continue;
    }
    result.set(key, enabled);
  }

  return result;
}

function buildTypedConfig(raw: Record<ConfigKey, RawValue>): AppConfig {
  const n = (k: ConfigKey): number => raw[k] as number;
  const b = (k: ConfigKey): boolean => raw[k] as boolean;
  const a = (k: ConfigKey): readonly number[] => raw[k] as readonly number[];
  const pair = (k: ConfigKey): readonly [number, number] => {
    const arr = a(k);
    return Object.freeze([arr[0], arr[1]] as const);
  };

  return deepFreeze<AppConfig>({
    raw: Object.freeze({ ...raw }),
    player: {
      speed: n('player.speed'),
      dash: {
        speedMultiplier: n('player.dash.speed-multiplier'),
        durationSec: n('player.dash.duration-sec'),
        cooldownSec: n('player.dash.cooldown-sec'),
      },
    },
    input: {
      gamepad: { deadzone: n('input.gamepad.deadzone') },
    },
    stretcher: {
      speed: n('stretcher.speed'),
      soloSpeedFactor: n('stretcher.solo-speed-factor'),
      twoPlayers: {
        oneAttachedFactor: n('stretcher.two-players.one-attached-factor'),
        bothAttachedFactor: n('stretcher.two-players.both-attached-factor'),
      },
      transferTimeSec: n('stretcher.transfer-time-sec'),
    },
    station: {
      xray: { scanTimeSec: n('station.xray.scan-time-sec') },
      bed: { cleaningTimeSec: n('station.bed.cleaning-time-sec') },
      autoclave: {
        processTimeSec: n('station.autoclave.process-time-sec'),
        contaminationTimeSec: n('station.autoclave.contamination-time-sec'),
      },
      surgery: { durationSec: n('station.surgery.duration-sec') },
      panel: { fixTimeSec: n('station.panel.fix-time-sec') },
      defibrillator: { chargeTimeSec: n('station.defibrillator.charge-time-sec') },
    },
    event: {
      spill: {
        slipDurationSec: n('event.spill.slip-duration-sec'),
        cleanTimeSec: n('event.spill.clean-time-sec'),
      },
      blackout: {
        maxDurationSec: n('event.blackout.max-duration-sec'),
        visionRadiusPx: n('event.blackout.vision-radius-px'),
      },
      codeBlue: {
        timeoutSec: n('event.code-blue.timeout-sec'),
        treatTimeSec: n('event.code-blue.treat-time-sec'),
        successPoints: n('event.code-blue.success-points'),
        failPenalty: n('event.code-blue.fail-penalty'),
      },
    },
    map: {
      water: { speedMultiplier: n('map.water.speed-multiplier') },
    },
    npc: {
      warnSec: n('npc.warn-sec'),
      stuckTimeoutSec: n('npc.stuck-timeout-sec'),
      idleRetrySec: n('npc.idle-retry-sec'),
      superviseTimeSec: n('npc.supervise-time-sec'),
      superviseBonus: n('npc.supervise-bonus'),
      escortTimeSec: n('npc.escort-time-sec'),
      escortBanSec: n('npc.escort-ban-sec'),
      stumbleSec: n('npc.stumble-sec'),
      scaling: {
        soloIntervalFactor: n('npc.scaling.solo-interval-factor'),
        crowdIntervalFactor: n('npc.scaling.crowd-interval-factor'),
      },
      becario: {
        speed: n('npc.becario.speed'),
        partialProgress: pair('npc.becario.partial-progress'),
        cleanTarget: n('npc.becario.clean-target'),
        weight: {
          procesarAMedias: n('npc.becario.weight.procesar-a-medias'),
          limpiarAMedias: n('npc.becario.weight.limpiar-a-medias'),
          reordenar: n('npc.becario.weight.reordenar'),
        },
      },
      visitante: {
        speed: n('npc.visitante.speed'),
        maxSpills: n('npc.visitante.max-spills'),
        sitSec: n('npc.visitante.sit-sec'),
        weight: {
          derramarCafe: n('npc.visitante.weight.derramar-cafe'),
          sentarseEnCama: n('npc.visitante.weight.sentarse-en-cama'),
          toquetear: n('npc.visitante.weight.toquetear'),
        },
      },
    },
    decay: {
      lifetimeSec: {
        venda: n('decay.lifetime-sec.venda'),
        jeringa: n('decay.lifetime-sec.jeringa'),
        instrumentalLimpio: n('decay.lifetime-sec.instrumental-limpio'),
      },
      stage: {
        pasandose: n('decay.stage.pasandose'),
        critico: n('decay.stage.critico'),
      },
      criticalBlinkSec: n('decay.critical-blink-sec'),
      multiplier: {
        hands: n('decay.multiplier.hands'),
        counter: n('decay.multiplier.counter'),
        fridge: n('decay.multiplier.fridge'),
      },
      scaling: { soloLifetimeFactor: n('decay.scaling.solo-lifetime-factor') },
      bed: {
        stainStart: n('decay.bed.stain-start'),
        veryDirtyAfterSec: n('decay.bed.very-dirty-after-sec'),
        veryDirtyCleaningTimeSec: n('decay.bed.very-dirty-cleaning-time-sec'),
      },
      spill: {
        scaleStart: n('decay.spill.scale-start'),
        spreadAfterSec: n('decay.spill.spread-after-sec'),
        maxCellsPerSource: n('decay.spill.max-cells-per-source'),
      },
    },
    movingStage: {
      conveyor: { speed: n('moving-stage.conveyor.speed') },
      void: { respawnSec: n('moving-stage.void.respawn-sec') },
      gate: { warnSec: n('moving-stage.gate.warn-sec') },
    },
    crazy: {
      throw: {
        holdSec: n('crazy.throw.hold-sec'),
        speed: n('crazy.throw.speed'),
        rangeCells: n('crazy.throw.range-cells'),
        heavyRangeCells: n('crazy.throw.heavy-range-cells'),
        catchBonus: n('crazy.throw.catch-bonus'),
      },
      powerup: {
        cooldownSec: n('crazy.powerup.cooldown-sec'),
        turbo: {
          durationSec: n('crazy.powerup.turbo.duration-sec'),
          speedMultiplier: n('crazy.powerup.turbo.speed-multiplier'),
        },
        magnet: {
          durationSec: n('crazy.powerup.magnet.duration-sec'),
          rangeCells: n('crazy.powerup.magnet.range-cells'),
        },
        fastHands: {
          durationSec: n('crazy.powerup.fast-hands.duration-sec'),
          multiplier: n('crazy.powerup.fast-hands.multiplier'),
        },
      },
      mutator: {
        durationSec: n('crazy.mutator.duration-sec'),
        intervalSec: pair('crazy.mutator.interval-sec'),
        waxFriction: n('crazy.mutator.wax-friction'),
        rushSpeedMultiplier: n('crazy.mutator.rush-speed-multiplier'),
        rushProcessMultiplier: n('crazy.mutator.rush-process-multiplier'),
      },
    },
    teleporter: { cooldownSec: n('teleporter.cooldown-sec') },
    combo: { windowSec: n('combo.window-sec'), steps: a('combo.steps') },
    mods: {
      endless: {
        lives: n('mods.endless.lives'),
        rampSec: n('mods.endless.ramp-sec'),
        minIntervalFactor: n('mods.endless.min-interval-factor'),
      },
      panic: {
        freezeSec: n('mods.panic.freeze-sec'),
        cooldownSec: n('mods.panic.cooldown-sec'),
      },
      wind: {
        intervalSec: n('mods.wind.interval-sec'),
        durationSec: n('mods.wind.duration-sec'),
        warnSec: n('mods.wind.warn-sec'),
        force: n('mods.wind.force'),
      },
    },
    debug: {
      physics: b('debug.physics'),
      allowUrlOverrides: b('debug.allow-url-overrides'),
    },
  });
}

function deepFreeze<T extends object>(obj: T): T {
  Object.freeze(obj);
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object' && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
}

/**
 * Carga, fusiona y valida la configuración según la prioridad:
 * `base < profile < stored (solo feature.*) < query (?flags= siempre, ?cfg.* solo si allowUrlOverrides)`.
 */
export function loadConfig(options: LoadConfigOptions): AppConfig {
  const baseName = options.baseFileName ?? 'application.properties';
  const baseEntries = parseProperties(options.base, baseName);
  const raw = {} as Record<ConfigKey, RawValue>;

  for (const [key, entry] of baseEntries) {
    if (!isKnownKey(key)) {
      throw new Error(`${entry.file}:${entry.line} · ${key} · clave desconocida en el esquema`);
    }
    raw[key] = parseValue(entry.value, CONFIG_SCHEMA[key], `${entry.file}:${entry.line} · ${key}`);
  }

  for (const schemaKey of Object.keys(CONFIG_SCHEMA) as ConfigKey[]) {
    if (!(schemaKey in raw)) {
      throw new Error(`${baseName}:1 · ${schemaKey} · falta en el archivo base`);
    }
  }

  if (options.profile !== undefined) {
    const profileName = options.profileFileName ?? 'application-profile.properties';
    const profileEntries = parseProperties(options.profile, profileName);
    for (const [key, entry] of profileEntries) {
      if (!isKnownKey(key)) {
        throw new Error(`${entry.file}:${entry.line} · ${key} · clave desconocida en el esquema`);
      }
      raw[key] = parseValue(entry.value, CONFIG_SCHEMA[key], `${entry.file}:${entry.line} · ${key}`);
    }
  }

  if (options.stored) {
    for (const [key, val] of Object.entries(options.stored)) {
      if (!isKnownKey(key) || !key.startsWith('feature.')) continue;
      if (typeof val === 'boolean') {
        raw[key] = val;
      }
    }
  }

  if (options.query) {
    const params = new URLSearchParams(options.query.startsWith('?') ? options.query.slice(1) : options.query);
    const flagsParam = params.get('flags');
    if (flagsParam !== null) {
      for (const [key, val] of parseFlagQueryToOverrides(flagsParam)) {
        raw[key] = val;
      }
    }

    const allowOverrides = raw['debug.allow-url-overrides'] === true;
    for (const [paramKey, paramVal] of params.entries()) {
      if (!paramKey.startsWith('cfg.')) continue;
      if (!allowOverrides) {
        console.warn(`[AppConfig] Ignorando '?${paramKey}' (debug.allow-url-overrides=false)`);
        continue;
      }
      const cfgKey = paramKey.slice(4);
      if (!isKnownKey(cfgKey)) {
        console.warn(`[AppConfig] Clave desconocida en URL '?${paramKey}'`);
        continue;
      }
      try {
        raw[cfgKey] = parseValue(paramVal, CONFIG_SCHEMA[cfgKey], `URL ?${paramKey}`);
      } catch (err) {
        console.warn(`[AppConfig] Valor inválido en URL: ${(err as Error).message}`);
      }
    }
  }

  return buildTypedConfig(raw);
}

const PROPERTY_FILES = import.meta.glob('./application*.properties', {
  query: '?raw',
  eager: true,
  import: 'default',
}) as Record<string, string>;

function resolveProfileFileName(mode: string): string | null {
  if (mode === 'development') return './application-dev.properties';
  if (mode === 'test') return './application-test.properties';
  return null;
}

function readStoredFlags(): Record<string, boolean> | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem('codigo-caos:flags');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : null;
  } catch {
    return null;
  }
}

let loadedConfig: AppConfig | null = null;
let loadedError: string | null = null;

try {
  const baseText = PROPERTY_FILES['./application.properties'];
  if (!baseText) {
    throw new Error('application.properties:1 · (archivo) · no encontrado');
  }
  const mode = import.meta.env.MODE ?? 'production';
  const profilePath = resolveProfileFileName(mode);
  const profileText = profilePath ? PROPERTY_FILES[profilePath] : undefined;
  const query = typeof window !== 'undefined' ? window.location.search : '';

  loadedConfig = loadConfig({
    base: baseText,
    baseFileName: 'application.properties',
    profile: profileText,
    profileFileName: profilePath?.replace('./', ''),
    stored: readStoredFlags(),
    query,
  });
} catch (err) {
  loadedError = (err as Error).message;
}

export const CONFIG_ERROR: string | null = loadedError;
export const CONFIG: AppConfig = loadedConfig as AppConfig;
