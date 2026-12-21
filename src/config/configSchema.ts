export type ConfigValueType = 'number' | 'boolean' | 'string' | 'number[]';

export interface ConfigFieldSchema {
  type: ConfigValueType;
  min?: number;
  max?: number;
  description: string;
}

const num = (description: string, min?: number, max?: number): ConfigFieldSchema => ({
  type: 'number',
  min,
  max,
  description,
});

const bool = (description: string): ConfigFieldSchema => ({
  type: 'boolean',
  description,
});

const numArr = (description: string, min?: number, max?: number): ConfigFieldSchema => ({
  type: 'number[]',
  min,
  max,
  description,
});

/** Esquema completo de claves válidas en `application.properties`. */
export const CONFIG_SCHEMA = {
  // Jugador
  'player.speed': num('Velocidad base del jugador (px/s)', 1),
  'player.dash.speed-multiplier': num('Multiplicador de velocidad del dash', 1),
  'player.dash.duration-sec': num('Duración del dash (s)', 0.01),
  'player.dash.cooldown-sec': num('Enfriamiento del dash (s)', 0),

  // Entrada
  'input.gamepad.deadzone': num('Zona muerta de sticks analógicos', 0, 0.95),

  // Camilla
  'stretcher.speed': num('Velocidad base de la camilla (px/s)', 1),
  'stretcher.solo-speed-factor': num('Factor de velocidad de camilla en 1P', 0.1, 2),
  'stretcher.two-players.one-attached-factor': num('Factor de velocidad con 1/2 jugadores enganchados', 0.1, 2),
  'stretcher.two-players.both-attached-factor': num('Factor de velocidad con 2/2 jugadores enganchados', 0.1, 2),
  'stretcher.transfer-time-sec': num('Tiempo de carga/descarga de camilla (s)', 0.1),

  // Estaciones
  'station.xray.scan-time-sec': num('Duración del escaneo en Rayos X (s)', 0.1),
  'station.bed.cleaning-time-sec': num('Duración de limpieza de cama (s)', 0.1),
  'station.autoclave.process-time-sec': num('Duración del autoclave (s)', 0.1),
  'station.autoclave.contamination-time-sec': num('Tiempo hasta contaminarse en autoclave (s)', 1),
  'station.surgery.duration-sec': num('Duración de cirugía en mesa Q (s)', 0.5),
  'station.panel.fix-time-sec': num('Duración de reparación del cuadro eléctrico (s)', 0.1),
  'station.defibrillator.charge-time-sec': num('Duración de carga del desfibrilador (s)', 0.1),

  // Emergencias
  'event.spill.slip-duration-sec': num('Duración del resbalón en charco (s)', 0.1),
  'event.spill.clean-time-sec': num('Duración de fregado de charco (s)', 0.1),
  'event.blackout.max-duration-sec': num('Duración máxima de apagón (s)', 1),
  'event.blackout.vision-radius-px': num('Radio de visión en apagón (px)', 32),
  'event.code-blue.timeout-sec': num('Cuenta atrás del Código Azul (s)', 1),
  'event.code-blue.treat-time-sec': num('Tiempo de reanimación en Código Azul (s)', 0.1),
  'event.code-blue.success-points': num('Puntos por salvar Código Azul', 0),
  'event.code-blue.fail-penalty': num('Penalización por fallar Código Azul', 0),

  // Mapa dinámico
  'map.water.speed-multiplier': num('Multiplicador de velocidad sobre inundación', 0.1, 1),

  // Banderas de funcionalidades (FF)
  'feature.npcs.enabled': bool('Activa los NPC torpes (MEC-08)'),
  'feature.npcs.becario.enabled': bool('Activa al NPC Becario'),
  'feature.npcs.visitante.enabled': bool('Activa al NPC Visitante'),
  'feature.decay.enabled': bool('Activa el deterioro con el tiempo (MEC-09)'),
  'feature.decay.items.enabled': bool('Activa frescura y caducidad de ítems'),
  'feature.decay.beds.enabled': bool('Activa camas muy sucias progresivas'),
  'feature.decay.spills.enabled': bool('Activa charcos que se extienden'),
  'feature.moving-stage.enabled': bool('Activa el movimiento del escenario (MEC-10)'),
  'feature.moving-stage.conveyors.enabled': bool('Activa cintas transportadoras'),
  'feature.moving-stage.platforms.enabled': bool('Activa plataformas móviles y foso'),
  'feature.moving-stage.gates.enabled': bool('Activa puertas automáticas'),
  'feature.crazy.enabled': bool('Activa habilidades locas y mutadores (MEC-11)'),
  'feature.crazy.throw.enabled': bool('Activa lanzar ítems'),
  'feature.crazy.powerups.enabled': bool('Activa máquina de cápsulas locas Y'),
  'feature.crazy.mutators.enabled': bool('Activa turnos locos / mutadores globales'),
  'feature.teleporters.enabled': bool('Activa portales teletransportadores O (MEC-12)'),
  'feature.combo.enabled': bool('Activa multiplicador de combo por altas (MEC-12)'),
  'feature.order-cards.enabled': bool('Activa tarjetas de pedido paso a paso estilo Overcooked (MEC-11)'),
  'feature.mods.enabled': bool('Activa modificadores y gadgets inspirados en mods (MEC-13)'),
  'feature.mods.endless.enabled': bool('Activa modo Turno Infinito'),
  'feature.mods.practice.enabled': bool('Activa modo Práctica'),
  'feature.mods.gadgets.enabled': bool('Activa tubos neumáticos V y Botón de Pánico S'),
  'feature.mods.wind.enabled': bool('Activa ráfagas de viento e inversión de cintas'),

  // NPC torpes
  'npc.warn-sec': num('Aviso previo de acción de NPC (s)', 0),
  'npc.stuck-timeout-sec': num('Tiempo para detectar atasco de NPC (s)', 0.5),
  'npc.idle-retry-sec': num('Espera si el NPC no halla objetivo (s)', 0.1),
  'npc.supervise-time-sec': num('Duración de supervisar al becario (s)', 0.1),
  'npc.supervise-bonus': num('Puntos bonus por supervisar al becario', 0),
  'npc.escort-time-sec': num('Duración de acompañar al visitante (s)', 0.1),
  'npc.escort-ban-sec': num('Tiempo fuera del visitante tras acompañarlo (s)', 1),
  'npc.stumble-sec': num('Duración del tropiezo del visitante (s)', 0.1),
  'npc.scaling.solo-interval-factor': num('Factor de intervalo de NPC en 1P', 0.1),
  'npc.scaling.crowd-interval-factor': num('Factor de intervalo de NPC en 3-4P', 0.1),
  'npc.becario.speed': num('Velocidad del becario (px/s)', 10),
  'npc.becario.partial-progress': numArr('Rango de progreso parcial del becario', 0.05, 0.95),
  'npc.becario.clean-target': num('Progreso objetivo de limpieza del becario', 0.05, 0.95),
  'npc.becario.weight.procesar-a-medias': num('Peso de procesar a medias', 0),
  'npc.becario.weight.limpiar-a-medias': num('Peso de limpiar a medias', 0),
  'npc.becario.weight.reordenar': num('Peso de reordenar encimeras', 0),
  'npc.visitante.speed': num('Velocidad del visitante (px/s)', 10),
  'npc.visitante.max-spills': num('Máximo de charcos simultáneos del visitante', 0),
  'npc.visitante.sit-sec': num('Tiempo que tarda el visitante en ensuciar cama (s)', 0.5),
  'npc.visitante.weight.derramar-cafe': num('Peso de derramar café', 0),
  'npc.visitante.weight.sentarse-en-cama': num('Peso de sentarse en cama', 0),
  'npc.visitante.weight.toquetear': num('Peso de toquetear encimera', 0),

  // Deterioro
  'decay.lifetime-sec.venda': num('Vida útil de la venda (s)', 1),
  'decay.lifetime-sec.jeringa': num('Vida útil de la jeringa (s)', 1),
  'decay.lifetime-sec.instrumental-limpio': num('Vida útil del instrumental limpio (s)', 1),
  'decay.stage.pasandose': num('Umbral de frescura para etapa pasándose', 0.01, 0.99),
  'decay.stage.critico': num('Umbral de frescura para etapa crítico', 0.01, 0.99),
  'decay.critical-blink-sec': num('Segundos finales de parpadeo rápido', 0),
  'decay.multiplier.hands': num('Multiplicador de deterioro en manos', 0),
  'decay.multiplier.counter': num('Multiplicador de deterioro en encimera', 0),
  'decay.multiplier.fridge': num('Multiplicador de deterioro en nevera', 0),
  'decay.scaling.solo-lifetime-factor': num('Factor de vida útil en 1P', 0.5),
  'decay.bed.stain-start': num('Mancha inicial en cama sucia', 0, 1),
  'decay.bed.very-dirty-after-sec': num('Tiempo hasta cama muy sucia (s)', 1),
  'decay.bed.very-dirty-cleaning-time-sec': num('Tiempo de limpieza de cama muy sucia (s)', 0.5),
  'decay.spill.scale-start': num('Escala inicial del charco', 0.1, 1),
  'decay.spill.spread-after-sec': num('Segundos hasta extender charco', 1),
  'decay.spill.max-cells-per-source': num('Máximo de celdas por foco de charco', 1),

  // Movimiento del escenario
  'moving-stage.conveyor.speed': num('Velocidad de cintas transportadoras (px/s)', 1),
  'moving-stage.void.respawn-sec': num('Tiempo de reaparición tras caer al foso (s)', 0.1),
  'moving-stage.gate.warn-sec': num('Aviso previo de cierre de puerta automática (s)', 0),

  // Habilidades locas
  'crazy.throw.hold-sec': num('Tiempo manteniendo grab para lanzar (s)', 0.05),
  'crazy.throw.speed': num('Velocidad del ítem lanzado (px/s)', 50),
  'crazy.throw.range-cells': num('Alcance de lanzamiento normal (celdas)', 1),
  'crazy.throw.heavy-range-cells': num('Alcance de lanzamiento pesado (celdas)', 1),
  'crazy.throw.catch-bonus': num('Puntos bonus por pase atrapado al vuelo', 0),
  'crazy.powerup.cooldown-sec': num('Tiempo de recarga de la máquina Y (s)', 1),
  'crazy.powerup.turbo.duration-sec': num('Duración de Turbo-Café (s)', 1),
  'crazy.powerup.turbo.speed-multiplier': num('Multiplicador de velocidad en Turbo-Café', 1),
  'crazy.powerup.magnet.duration-sec': num('Duración de Guante Imán (s)', 1),
  'crazy.powerup.magnet.range-cells': num('Alcance de Guante Imán (celdas)', 1),
  'crazy.powerup.fast-hands.duration-sec': num('Duración de Manos de Cirujano (s)', 1),
  'crazy.powerup.fast-hands.multiplier': num('Multiplicador de proceso en Manos de Cirujano', 1),
  'crazy.mutator.duration-sec': num('Duración de mutador global (s)', 1),
  'crazy.mutator.interval-sec': numArr('Intervalo entre mutadores globales (s)', 5),
  'crazy.mutator.wax-friction': num('Inercia de suelo encerado (0..0.99)', 0, 0.99),
  'crazy.mutator.rush-speed-multiplier': num('Multiplicador de velocidad en Hora Punta', 1),
  'crazy.mutator.rush-process-multiplier': num('Multiplicador de proceso en Hora Punta', 1),

  // Teletransportes y Combo
  'teleporter.cooldown-sec': num('Enfriamiento por entidad en portales O (s)', 0.1),
  'combo.window-sec': num('Ventana de tiempo para mantener combo (s)', 1),
  'combo.steps': numArr('Escalones de multiplicador de combo', 1),

  // Mods de Turno y Gadgets (MEC-13, Fase 14)
  'mods.endless.lives': num('Vidas iniciales en Turno Infinito', 1),
  'mods.endless.ramp-sec': num('Cada cuántos segundos acelera Turno Infinito', 5),
  'mods.endless.min-interval-factor': num('Factor mínimo de intervalo en Turno Infinito', 0.2, 1),
  'mods.panic.freeze-sec': num('Duración de congelación del Botón de Pánico (s)', 1),
  'mods.panic.cooldown-sec': num('Enfriamiento del Botón de Pánico (s)', 1),
  'mods.wind.interval-sec': num('Intervalo entre ráfagas de viento (s)', 5),
  'mods.wind.duration-sec': num('Duración de cada ráfaga de viento (s)', 1),
  'mods.wind.warn-sec': num('Aviso previo de ráfaga de viento (s)', 0),
  'mods.wind.force': num('Fuerza de empuje del viento (px/s)', 1),

  // Depuración
  'debug.physics': bool('Muestra hitboxes de Arcade Physics'),
  'debug.allow-url-overrides': bool('Permite ?cfg.<clave>= en URL'),
} as const satisfies Record<string, ConfigFieldSchema>;

export type ConfigKey = keyof typeof CONFIG_SCHEMA;

export interface AppConfig {
  readonly raw: Readonly<Record<ConfigKey, number | boolean | string | readonly number[]>>;
  readonly player: {
    readonly speed: number;
    readonly dash: {
      readonly speedMultiplier: number;
      readonly durationSec: number;
      readonly cooldownSec: number;
    };
  };
  readonly input: {
    readonly gamepad: { readonly deadzone: number };
  };
  readonly stretcher: {
    readonly speed: number;
    readonly soloSpeedFactor: number;
    readonly twoPlayers: {
      readonly oneAttachedFactor: number;
      readonly bothAttachedFactor: number;
    };
    readonly transferTimeSec: number;
  };
  readonly station: {
    readonly xray: { readonly scanTimeSec: number };
    readonly bed: { readonly cleaningTimeSec: number };
    readonly autoclave: {
      readonly processTimeSec: number;
      readonly contaminationTimeSec: number;
    };
    readonly surgery: { readonly durationSec: number };
    readonly panel: { readonly fixTimeSec: number };
    readonly defibrillator: { readonly chargeTimeSec: number };
  };
  readonly event: {
    readonly spill: { readonly slipDurationSec: number; readonly cleanTimeSec: number };
    readonly blackout: { readonly maxDurationSec: number; readonly visionRadiusPx: number };
    readonly codeBlue: {
      readonly timeoutSec: number;
      readonly treatTimeSec: number;
      readonly successPoints: number;
      readonly failPenalty: number;
    };
  };
  readonly map: {
    readonly water: { readonly speedMultiplier: number };
  };
  readonly npc: {
    readonly warnSec: number;
    readonly stuckTimeoutSec: number;
    readonly idleRetrySec: number;
    readonly superviseTimeSec: number;
    readonly superviseBonus: number;
    readonly escortTimeSec: number;
    readonly escortBanSec: number;
    readonly stumbleSec: number;
    readonly scaling: {
      readonly soloIntervalFactor: number;
      readonly crowdIntervalFactor: number;
    };
    readonly becario: {
      readonly speed: number;
      readonly partialProgress: readonly [number, number];
      readonly cleanTarget: number;
      readonly weight: {
        readonly procesarAMedias: number;
        readonly limpiarAMedias: number;
        readonly reordenar: number;
      };
    };
    readonly visitante: {
      readonly speed: number;
      readonly maxSpills: number;
      readonly sitSec: number;
      readonly weight: {
        readonly derramarCafe: number;
        readonly sentarseEnCama: number;
        readonly toquetear: number;
      };
    };
  };
  readonly decay: {
    readonly lifetimeSec: {
      readonly venda: number;
      readonly jeringa: number;
      readonly instrumentalLimpio: number;
    };
    readonly stage: { readonly pasandose: number; readonly critico: number };
    readonly criticalBlinkSec: number;
    readonly multiplier: {
      readonly hands: number;
      readonly counter: number;
      readonly fridge: number;
    };
    readonly scaling: { readonly soloLifetimeFactor: number };
    readonly bed: {
      readonly stainStart: number;
      readonly veryDirtyAfterSec: number;
      readonly veryDirtyCleaningTimeSec: number;
    };
    readonly spill: {
      readonly scaleStart: number;
      readonly spreadAfterSec: number;
      readonly maxCellsPerSource: number;
    };
  };
  readonly movingStage: {
    readonly conveyor: { readonly speed: number };
    readonly void: { readonly respawnSec: number };
    readonly gate: { readonly warnSec: number };
  };
  readonly crazy: {
    readonly throw: {
      readonly holdSec: number;
      readonly speed: number;
      readonly rangeCells: number;
      readonly heavyRangeCells: number;
      readonly catchBonus: number;
    };
    readonly powerup: {
      readonly cooldownSec: number;
      readonly turbo: { readonly durationSec: number; readonly speedMultiplier: number };
      readonly magnet: { readonly durationSec: number; readonly rangeCells: number };
      readonly fastHands: { readonly durationSec: number; readonly multiplier: number };
    };
    readonly mutator: {
      readonly durationSec: number;
      readonly intervalSec: readonly [number, number];
      readonly waxFriction: number;
      readonly rushSpeedMultiplier: number;
      readonly rushProcessMultiplier: number;
    };
  };
  readonly teleporter: { readonly cooldownSec: number };
  readonly combo: { readonly windowSec: number; readonly steps: readonly number[] };
  readonly mods: {
    readonly endless: {
      readonly lives: number;
      readonly rampSec: number;
      readonly minIntervalFactor: number;
    };
    readonly panic: {
      readonly freezeSec: number;
      readonly cooldownSec: number;
    };
    readonly wind: {
      readonly intervalSec: number;
      readonly durationSec: number;
      readonly warnSec: number;
      readonly force: number;
    };
  };
  readonly debug: {
    readonly physics: boolean;
    readonly allowUrlOverrides: boolean;
  };
}
