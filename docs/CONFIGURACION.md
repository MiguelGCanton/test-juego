# Configuración — `application.properties`

> **Solo diseño (Fase 9, T-56…T-58).** Equivalente al `application.properties` de Spring Boot: **un archivo de texto con todas las variables ajustables del juego**, con perfiles por entorno y anulaciones puntuales. Decisiones DEC-035…DEC-038.

## Archivos
```
src/config/
  application.properties        Base (producción). Contiene TODAS las claves.
  application-dev.properties    Perfil "dev"  (npm run dev):   solo las claves que cambian.
  application-test.properties   Perfil "test" (npm test):      solo las claves que cambian.
  configSchema.ts               Tipo, rango y descripción de cada clave (validación).
  AppConfig.ts                  Carga, fusiona, valida y expone CONFIG (objeto congelado).
```
- Los `.properties` se importan con `?raw` de Vite (`import.meta.glob(..., { query: '?raw', eager: true })`), así que la carga es **síncrona** y funciona igual en el navegador y en Vitest.
- El perfil se elige con `import.meta.env.MODE`: `development` → `dev`, `test` → `test`, `production` → solo base.
- Los valores se empaquetan en el build: cambiar el archivo requiere `npm run build` (DEC-037).

## Formato (subconjunto de Java `.properties`)
- `clave=valor`, espacios alrededor de `=` ignorados. Comentarios con `#` o `!` al inicio de línea. Líneas vacías ignoradas.
- Claves en minúsculas, `kebab-case` separado por puntos: `player.dash.cooldown-sec`.
- Tipos: `number`, `boolean` (`true`/`false`), `string`, `number[]` (separado por comas, p. ej. `0.4,0.7`).
- **No** se admiten placeholders `${...}` ni líneas continuadas con `\` (DEC-036).

## Orden de prioridad (de menor a mayor)
1. `application.properties`
2. `application-<perfil>.properties`
3. `localStorage` `codigo-caos:flags` — **solo claves `feature.*`**, escritas desde Opciones → Funciones experimentales.
4. URL:
   - `?flags=npcs,-npcs.visitante` (o `all` / `none`) — atajo para `feature.*`, **siempre** disponible.
   - `?cfg.<clave>=<valor>` (p. ej. `?cfg.player.speed=300`) — cualquier clave, **solo** si `debug.allow-url-overrides=true` (perfil dev).

## Validación (fallo rápido, como Spring)
Al arrancar, `AppConfig` lanza un error claro (`archivo:línea · clave · motivo`) y `BootScene` lo muestra en pantalla si:
- una clave no está en `configSchema.ts` (error tipográfico);
- un valor no es del tipo o queda fuera de rango;
- una clave aparece dos veces en el mismo archivo;
- falta en `application.properties` alguna clave del esquema (el archivo base es la documentación completa).

Las anulaciones por URL inválidas no rompen el juego: se ignoran con `console.warn`.

## Qué va en el archivo y qué no
| Va en `application.properties` | Se queda en `constants.ts` |
|---|---|
| Valores de ajuste (velocidades, tiempos, puntos, probabilidades, multiplicadores), banderas, depuración | Invariantes estructurales: `GAME_WIDTH/HEIGHT`, `TILE_SIZE`, `GRID_*`, `HUD_HEIGHT`, `MAX_PLAYERS`, colores, fuentes, `SCENE_KEYS`, `REGISTRY_KEYS` |

Los datos de diseño de contenido (recetas, niveles) siguen en `config/recipes.ts` y `levels/` (DEC-009). `constants.ts` **re-exporta** las constantes ajustables leyendo `CONFIG` (`export const PLAYER_SPEED = CONFIG.player.speed`), así el código existente no cambia sus imports (T-57).

## Banderas de funcionalidades
La jerarquía se deduce de la clave: `feature.npcs.becario.enabled` es hija de `feature.npcs.enabled`. El **id corto** (para URL y UI) es la clave sin `feature.` ni `.enabled`: `npcs`, `npcs.becario`, `npcs.visitante`, `decay`, `decay.items`, `decay.beds`, `decay.spills`. Reglas completas en [MECANICAS.md §FF](MECANICAS.md#ff--banderas-de-funcionalidades-fase-9).

## `application.properties` (contenido completo de referencia)
```properties
# =====================================================================
#  Código Caos · application.properties (base / producción)
#  Perfiles: application-dev.properties, application-test.properties
#  Ver docs/CONFIGURACION.md
# =====================================================================

# --- Jugador (base, T-05/T-06) ---
player.speed=240
player.dash.speed-multiplier=2.5
player.dash.duration-sec=0.18
player.dash.cooldown-sec=1.5

# --- Entrada ---
input.gamepad.deadzone=0.25

# --- Camilla (MEC-03) ---
stretcher.speed=180
stretcher.solo-speed-factor=0.7
stretcher.two-players.one-attached-factor=0.4
stretcher.two-players.both-attached-factor=1.0
stretcher.transfer-time-sec=1.0

# --- Estaciones (MEC-01..05) ---
station.xray.scan-time-sec=4.0
station.bed.cleaning-time-sec=2.0
station.autoclave.process-time-sec=8.0
station.autoclave.contamination-time-sec=20.0
station.surgery.duration-sec=6.0
station.panel.fix-time-sec=3.0
station.defibrillator.charge-time-sec=3.0

# --- Emergencias (MEC-05) ---
event.spill.slip-duration-sec=0.6
event.spill.clean-time-sec=2.0
event.blackout.max-duration-sec=25.0
event.blackout.vision-radius-px=160
event.code-blue.timeout-sec=25.0
event.code-blue.treat-time-sec=2.0
event.code-blue.success-points=200
event.code-blue.fail-penalty=150

# --- Mapa dinámico (MEC-07) ---
map.water.speed-multiplier=0.6

# --- Banderas de funcionalidades (FF, Fase 9+) ---
# Un hijo solo cuenta si su padre está activo. Las banderas solo QUITAN:
# un nivel sin NPC/deterioro no los gana aunque estén activas.
feature.npcs.enabled=false
feature.npcs.becario.enabled=true
feature.npcs.visitante.enabled=true
feature.decay.enabled=false
feature.decay.items.enabled=true
feature.decay.beds.enabled=true
feature.decay.spills.enabled=true
feature.moving-stage.enabled=false
feature.moving-stage.conveyors.enabled=true
feature.moving-stage.platforms.enabled=true
feature.moving-stage.gates.enabled=true
feature.crazy.enabled=false
feature.crazy.throw.enabled=true
feature.crazy.powerups.enabled=true
feature.crazy.mutators.enabled=true
feature.teleporters.enabled=false
feature.combo.enabled=true
feature.order-cards.enabled=false
feature.mods.enabled=false
feature.mods.endless.enabled=false
feature.mods.practice.enabled=false
feature.mods.gadgets.enabled=true
feature.mods.wind.enabled=true

# --- NPC torpes (MEC-08) ---
npc.warn-sec=1.5
npc.stuck-timeout-sec=5
npc.idle-retry-sec=1
npc.supervise-time-sec=1
npc.supervise-bonus=20
npc.escort-time-sec=1
npc.escort-ban-sec=30
npc.stumble-sec=1
npc.scaling.solo-interval-factor=1.3
npc.scaling.crowd-interval-factor=0.85
npc.becario.speed=150
npc.becario.partial-progress=0.4,0.7
npc.becario.clean-target=0.5
npc.becario.weight.procesar-a-medias=4
npc.becario.weight.limpiar-a-medias=3
npc.becario.weight.reordenar=2
npc.visitante.speed=120
npc.visitante.max-spills=2
npc.visitante.sit-sec=4
npc.visitante.weight.derramar-cafe=4
npc.visitante.weight.sentarse-en-cama=3
npc.visitante.weight.toquetear=3

# --- Deterioro (MEC-09) ---
decay.lifetime-sec.venda=45
decay.lifetime-sec.jeringa=35
decay.lifetime-sec.instrumental-limpio=40
decay.stage.pasandose=0.6
decay.stage.critico=0.3
decay.critical-blink-sec=5
decay.multiplier.hands=1
decay.multiplier.counter=1
decay.multiplier.fridge=0
decay.scaling.solo-lifetime-factor=1.25
decay.bed.stain-start=0.5
decay.bed.very-dirty-after-sec=40
decay.bed.very-dirty-cleaning-time-sec=3.5
decay.spill.scale-start=0.6
decay.spill.spread-after-sec=25
decay.spill.max-cells-per-source=3

# --- Movimiento del escenario (MEC-10, Fase 11) ---
moving-stage.conveyor.speed=90
moving-stage.void.respawn-sec=1.5
moving-stage.gate.warn-sec=2.0

# --- Habilidades locas (MEC-11, Fase 12) ---
crazy.throw.hold-sec=0.25
crazy.throw.speed=480
crazy.throw.range-cells=4
crazy.throw.heavy-range-cells=2
crazy.throw.catch-bonus=10
crazy.powerup.cooldown-sec=18
crazy.powerup.turbo.duration-sec=8
crazy.powerup.turbo.speed-multiplier=1.6
crazy.powerup.magnet.duration-sec=10
crazy.powerup.magnet.range-cells=2
crazy.powerup.fast-hands.duration-sec=10
crazy.powerup.fast-hands.multiplier=2.0
crazy.mutator.duration-sec=12
crazy.mutator.interval-sec=45,65
crazy.mutator.wax-friction=0.92
crazy.mutator.rush-speed-multiplier=1.35
crazy.mutator.rush-process-multiplier=1.5

# --- Teletransportes y Combo (MEC-12, Fase 13) ---
teleporter.cooldown-sec=1.5
combo.window-sec=18
combo.steps=1.0,1.25,1.5,2.0

# --- Mods de Turno y Gadgets (MEC-13, Fase 14) ---
mods.endless.lives=3
mods.endless.ramp-sec=45
mods.endless.min-interval-factor=0.5
mods.panic.freeze-sec=8
mods.panic.cooldown-sec=35
mods.wind.interval-sec=30
mods.wind.duration-sec=6
mods.wind.warn-sec=2
mods.wind.force=75

# --- Depuración ---
debug.physics=false
debug.allow-url-overrides=false
```

## `application-dev.properties`
```properties
# Perfil de desarrollo: todo lo nuevo activo y anulaciones por URL permitidas.
feature.npcs.enabled=true
feature.decay.enabled=true
feature.moving-stage.enabled=true
feature.crazy.enabled=true
feature.teleporters.enabled=true
feature.order-cards.enabled=true
feature.mods.enabled=true
debug.allow-url-overrides=true
```

## `application-test.properties`
```properties
# Perfil de tests: deterministas, sin funcionalidades experimentales salvo que el test las active.
feature.npcs.enabled=false
feature.decay.enabled=false
feature.moving-stage.enabled=false
feature.crazy.enabled=false
feature.teleporters.enabled=false
```

> Al cerrar la QA de cada fase (T-65, T-73, T-80, T-87, T-92) se cambia su bandera padre a `true` en `application.properties` (DEC-029).
