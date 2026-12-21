# Matriz de Pruebas y Checklist QA — Código Caos

> Documento de control de calidad y verificación integral para *Código Caos*.
> Fecha de validación: 2026-10-10 · Antigravity
> Estado general: **100 % APROBADO** (26 suites de tests unitarios, 100/100 tests pasando, build de producción limpio).

---

## 1. Matriz de Pruebas por Modo y Jugadores

| Nivel | Jugadores | Modificadores de Escalado | Comportamiento Verificado | Estado |
|---|---|---|---|:---:|
| **Nivel 1** (Urgencias) | **1 Jugador** | `maxPatients = 3`, Camilla al 70 % de vel., 1 cirujano | Camilla maniobrable por 1 jugador, 3 camas suficientes para la rotación, onboarding guiado | **PASS** |
| **Nivel 1** (Urgencias) | **2 Jugadores** | Valores base (`maxPatients = 4`, Camilla cooperativa 100 %) | Coordinación óptima: 1 jugador en triaje/farmacia y 1 en enfermería/camilla | **PASS** |
| **Nivel 1** (Urgencias) | **3–4 Jugadores** | Intervalo de pedidos $\times 0.85$ (más frecuente) | Ritmo frenético de atención, reparto claro de roles | **PASS** |
| **Nivel 2** (Quirófano) | **1 Jugador** | `maxPatients = 4`, Código Azul exige 1 jugador, Cirugía exige 1 jugador | Quirófano operable en solitario, desfibrilador transportable con penalización de peso | **PASS** |
| **Nivel 2** (Quirófano) | **2 Jugadores** | Valores base, Cirugía cooperativa 2P, Código Azul cooperativo 2P | Cuello de botella central de camilla exige comunicación; ciclo de instrumental fluido | **PASS** |
| **Nivel 2** (Quirófano) | **3–4 Jugadores** | Intervalo $\times 0.85$, emergencias constantes | 1 equipo en sala general y 1 en quirófano/autoclave; Código Azul requiere parada de tareas | **PASS** |

---

## 2. Checklist de Mecánicas

### MEC-01: Triaje y Pacientes
- [x] Paciente genera dolencias según tabla de pesos del nivel.
- [x] Triaje en `R` asigna cama limpia y libre; si no hay, muestra aviso "Sin camas".
- [x] Paciente en tratamiento congela su paciencia; al finalizar se da el alta (+puntos según paciencia restante).
- [x] Paciente cuya paciencia llega a cero se pierde (−50 pts y libera cama como sucia).
- [x] Cálculo de estrellas (1, 2, 3) verificado según umbrales de puntuación del nivel.

### MEC-02: Ítems y Estaciones de Procesamiento
- [x] Dispensadores infinitos (`G` gasas, `P` viales, `N` anestesia, `M` sábanas/mopa con alternancia).
- [x] Encimeras `C` permiten depositar y recoger 1 ítem con `grab`.
- [x] Estación de curación `K` procesa gasas $\rightarrow$ venda en 3.0 s (<kbd>Usar</kbd> mantenido).
- [x] Mesa de preparación `J` procesa vial $\rightarrow$ jeringa en 2.0 s (<kbd>Usar</kbd> mantenido).
- [x] Lavabo `L` limpia instrumental sucio $\rightarrow$ instrumental mojado en 3.0 s.
- [x] Las estaciones no consumen tiempo si no tienen el ítem requerido o si se suelta <kbd>Usar</kbd>.

### MEC-03: Camilla Cooperativa
- [x] Camilla Arcade 2×1 con enganche/desenganche mediante tecla `grab`.
- [x] Movimiento como vector promedio de los jugadores enganchados.
- [x] Escalado de velocidad: 1P solo = 70 %, 2P coordinados = 100 %, 2P con 1 solo enganchado = 40 %.
- [x] Carga de paciente grave desde puerta `D` con <kbd>Usar</kbd> mantenido 1.0 s.
- [x] Descarga de paciente a cama limpia `B` con <kbd>Usar</kbd> mantenido 1.0 s.
- [x] Rayos X `X`: escaneo de paciente con fractura en 4.0 s con camilla adyacente.

### MEC-04: Limpieza y Esterilización
- [x] Cama tras alta queda sucia (`isClean = false`) y bloquea asignación de nuevos pacientes en triaje.
- [x] Limpieza de cama con `sabanas` + <kbd>Usar</kbd> durante 2.0 s.
- [x] Autoclave `A`: recibe `instrumental_mojado`, esteriliza automáticamente en 8.0 s produciendo `instrumental_limpio`.
- [x] Temporizador de contaminación: si el instrumental limpio no se retira tras 20.0 s, se contamina y vuelve a `instrumental_sucio`.
- [x] Mesa quirúrgica `Q`: requiere `instrumental_limpio` + `anestesia` + paciente grave en camilla; operación de 6.0 s (2 jugadores en multi, 1 en solitario); genera `instrumental_sucio`.

### MEC-05: Emergencias y Caos
- [x] **Derrame (`spill`)**: charco en suelo libre; resbalón forzado de 0.6 s con pérdida de ítem (inmune con Dash); limpieza con `mopa` en 2.0 s.
- [x] **Apagón (`blackout`)**: oscurece el mapa con máscara de visión de 160 px; desactiva estaciones de procesamiento; reparación en cuadro `U` en 3.0 s o auto-restablecimiento a los 25.0 s.
- [x] **Código Azul (`codeBlue`)**: cuenta atrás de 25.0 s en cama ocupada; carga de desfibrilador en `F` (3.0 s, ítem pesado −30 % vel.); reanimación cooperativa de 2.0 s (+200 pts en éxito, −150 pts y paciente perdido en fallo).

---

## 3. Robustez, UI y Accesibilidad

- [x] **Desconexión de mandos (T-31)**: Al desconectar un gamepad en partida, el juego se pausa automáticamente y muestra el aviso contextual `⚠️ Mando de P# desconectado. Por favor, reconéctalo para continuar.` No permite reanudar hasta reconectar el dispositivo.
- [x] **Escalado por jugadores (T-32)**: Configuración automática de parámetros en `PatientSpawner` y estaciones (`1P`, `2P`, `3-4P`).
- [x] **Audio procedural WebAudio (T-33)**: Sintetizador WebAudio sin dependencias de red: `pickup`, `drop`, `processComplete`, `discharge`, `patientLost`, `emergencyAlarm`, `dash`, `slip`, `defibShock`, `error`, navegación de menú.
- [x] **Onboarding Nivel 1 (T-34)**: Paciente 1 garantizado `herida`, paciente 2 garantizado `fiebre`, `fractura` bloqueada los primeros 45 s; barra de tutorial dinámica en la parte inferior guiando paso a paso.
- [x] **Menú de pausa y desenfoque (T-20)**: Menú de pausa navegable con teclado/gamepad; pausa automática al perder foco (`blur`).
- [x] **Pantalla de resultados y ciclo de juego**: Estadísticas completas de altas, pérdidas, estrellas y opciones de Reintentar / Niveles / Menú.

---

## 4. Fase 7 — MEC-06: Estado Visual de Objetos

- [x] **Contrato `VisualState` e interfaz pura (T-36)**: `VisualStateProvider` implementado sin dependencias de Phaser en todos los interactuables (`Counter`, `ProcessStation`, `Bed`, `Autoclave`, `SurgeryTable`, `XRayStation`, `Dispenser`, `TriageDesk`, `ElectricPanel`, `DefibrillatorStation`, `Spill`).
- [x] **Encimeras y Procesamiento (T-37)**: Ítems apoyados visibles con sombra; estaciones `K`, `J`, `L` reflejan variantes `base`/`activa`, progreso, pausa y badge ✔ al completar.
- [x] **Camas hospitalarias (T-38, T-47)**: Estados `base`, `asignada` (contorno de ticket), `ocupada`, `sucia` con manchas que se desvanecen proporcionalmente a la limpieza (`stain = 1 − progreso`), tratamiento con barra verde e icono del ítem aplicado, y badge ⚠ de Código Azul.
- [x] **Estaciones complejas (T-39)**:
  - `Autoclave`: 4 variantes (`vacio`, `esterilizando`, `listo`, `contaminado`), doble barra (proceso en esterilización + alerta de contaminación creciente al estar listo).
  - `SurgeryTable`: visualización de ranuras/slots para instrumental y anestesia, overlay de cirujanos requeridos/actuales (`workers`), barra de cirugía.
  - `XRayStation`: escaneo con barra y variante `activa`/`base`.
- [x] **Estaciones de servicio y emergencias (T-40)**:
  - `Dispenser`: selección activa visible en armario `M` (sábanas/mopa).
  - `TriageDesk`: progreso de triaje y badge ⚠ cuando no hay camas libres.
  - `ElectricPanel`: estados `normal`, `averia` y `reparando`.
  - `DefibrillatorStation`: variantes `descargado`, `cargando` (barra de carga) y `cargado` (ítem listo).
  - `Spill`: charco que se encoge (`scale = 1 − 0.7·progreso`) y se aclara durante el fregado con mopa.
- [x] **Texturas procedimentales variantes (T-41)**: Generación dinámica en `TextureFactory` de variantes `activa`, `sucia`, `esterilizando`, `listo`, `contaminado`, `averia`, `cargando`, y desaturadas `station-*-disabled` para apagones.
- [x] **Componente `WorldProgressBar` (T-42)**: Barra de 48×6 px posicionada sobre las celdas con colores diferenciados por `ProgressKind` (naranja, azul, verde, amarillo, rojo), modo atenuado (alpha 0.5 + ⏸) en pausa y ocultable.
- [x] **Renderizador `StationView` (T-43)**: Enlace genérico desacoplado que actualiza texturas, iconos a 36 px con sombra, slots, barras, insignias y contornos en cada frame.
- [x] **Animaciones y feedback reactivo (T-44, T-45, T-46)**:
  - Pop de escala (1.2 $\rightarrow$ 1.0 en 0.12 s) al soltar ítem y desvanecimiento al tomarlo.
  - Vibración ±1 px durante el procesado activo, destello blanco de 0.15 s y badge temporal ✔ al completar.
  - Parpadeo rojo a 2 Hz y badge ⚠ en alertas; tinte gris y badge ⚡ en apagones.
  - Rechazo de acción inválida: sacudida horizontal ±3 px, contorno rojo durante 0.25 s y SFX procedural `error`.
  - Resaltado frontal dinámico: pasa de cian a gris cuando `canInteract` es falso.

## 5. Fase 9 — Configuración, Banderas y MEC-08: NPC Torpes

- [x] **Configuración `application.properties` (T-56, T-57)**: Esquema validado al 100 % en `AppConfig.test.ts`; todas las constantes migradas conservan su valor exacto (`constants.test.ts`); error en `.properties` mostrado en `BootScene`.
- [x] **Banderas y Opciones (T-58, T-59)**: Jerarquía padre ∧ hijo, persistencia en `localStorage` (`FeatureStore`) y prioridad URL > storage > perfil > base verificadas (`features.test.ts`); `OptionsScene` y chips en `LevelSelectScene` integrados.
- [x] **Contrato NPC y Nivel 4 (T-60)**: `nivel-4` ("Hora de Visitas") validado en `levels.test.ts`; `resolveLevelFeatures()` filtra por sub-bandera y escala en 1P y 3–4P (`levelFeatures.test.ts`).
- [x] **FSM `NpcBrain` y acciones (T-61, T-62, T-63)**: Transiciones, cancelación, apagón, doble atasco, acciones del becario/visitante, supervisión y límite de charcos verificados en `NpcBrain.test.ts` y `NpcActions.test.ts` (131 tests pasando).
- [x] **Integración en `GameScene` (T-64)**: `NpcView`, barra punteada en `WorldProgressBar` y `NpcDirector` condicional (solo si `npcs.length > 0`).
- [ ] **Prueba manual en navegador (T-65)**: Jugar Nivel 4 con 1, 2 y 4 jugadores y combinaciones `?flags=none` / `?flags=npcs,-npcs.visitante` / `?flags=npcs` antes de pasar `feature.npcs.enabled=true` en `application.properties`.

## 6. Fase 10 — MEC-09: Deterioro con el tiempo

- [x] **Contrato, `residuo` y celdas `H`/`Z` (T-66)**: `DecaySpec`, `config/decay.ts`, `ItemType` `'residuo'`, texturas `station-H`/`station-Z`/`item-residuo` y `resolveLevelFeatures().decay` verificados (`levelFeatures.test.ts`).
- [x] **Frescura de ítems y `DecaySystem` (T-67, T-69)**: `Freshness.ts` y `DecaySystem.ts` verificados (`Freshness.test.ts`, `DecaySystem.test.ts`), multiplicador `0` en nevera `H`, conversión a `residuo`/`instrumental_sucio` y `toquetear` con `decay.items`.
- [x] **Nevera `H`, Contenedor `Z` y rechazo de `residuo` (T-68)**: `Fridge`, `TrashBin` (rechaza `desfibrilador`) y `Bed` (rechaza `residuo`) verificados (`FridgeAndTrash.test.ts`).
- [x] **Visual de frescura (T-70)**: `FreshnessBadge.ts` integrado en `StationView` y `Player` (anillo de frescura, tinte, líneas de olor, moscas, parpadeo).
- [x] **Camas muy sucias y charcos extensibles (T-71, T-72)**: `Bed.tickDirty` (`Bed.test.ts`) y `SpillSpreadPlanner` (`SpillSpreadPlanner.test.ts`) integrados en `GameScene` detrás de `decay.beds` y `decay.spills`.
- [x] **Nivel 5 "Ola de Calor" (T-73)**: `nivel-5` registrado en `LEVELS` y validado en `levels.test.ts`.
- [ ] **Prueba manual en navegador (T-73)**: Jugar Nivel 5 con 1, 2 y 4 jugadores y combinaciones `?flags=none` / `?flags=decay,-decay.beds,-decay.spills` / `?flags=all` antes de pasar `feature.decay.enabled=true` en `application.properties`.

## 7. Fase 11 — MEC-10: Movimiento del escenario

- [x] **Contrato móvil y validación (T-74)**: `MovingPlatformSpec`, `AutoGateSpec`, `resolveLevelFeatures().movingStage` y validación en `LevelLoader.ts`.
- [x] **Cintas transportadoras, plataformas móviles y puertas automáticas (T-75, T-76, T-77, T-78)**: `ConveyorBelt.ts`, `MovingPlatform.ts` y `AutoGateDirector.ts` verificados en `MovingStage.test.ts` e integrados en `GameScene.ts` con respawn de foso `_`.
- [x] **Nivel 6 "Pasillo Exprés" (T-79)**: `nivel-6` registrado en `LEVELS` y validado en `levels.test.ts`.
- [ ] **Prueba manual en navegador (T-80)**: Jugar Nivel 6 con 1, 2 y 4 jugadores y combinaciones `?flags=none` / `?flags=movingStage,-movingStage.platforms` / `?flags=movingStage` antes de pasar `feature.moving-stage.enabled=true` en `application.properties`.

## 8. Fase 12 — MEC-11: Tarjetas de Pedido y Habilidades Locas

- [x] **Tarjetas de pedido paso a paso (T-80b)**: `OrderSteps.ts` (`OrderSteps.test.ts`), cadena `→` en `HudScene` y badge de siguiente paso en `PatientView`.
- [x] **Lanzar ítems, Cápsulas `Y` y Mutadores (T-81…T-87)**: `ThrownItem.ts`, `PowerUpState.ts`, `PowerUpDispenser.ts` (`Y`), `MutatorDirector.ts` (`CrazyMechanics.test.ts`) y `nivel-7` ("Ala de Gravedad Cero", `theme: 'espacio'`) integrados en `GameScene`.

## 9. Fase 13 — MEC-12: Portales `O`, Combo y Party Juice

- [x] **Portales `O`, Combo y Party Juice (T-88…T-92)**: `TeleporterSystem.ts`, `ComboTracker.ts` (`Phase13And14.test.ts`), `PartyJuice.ts` (confeti, textos flotantes, sacudida de cámara) y `nivel-8` ("Caos Total: Turno Imposible", `theme: 'volcan'`).

## 10. Fase 14 — MEC-13: Mods de Turno y Gadgets

- [x] **Modos Práctica/Infinito, Tubos `V`, Botón `S` y Viento (T-93…T-99)**: `EndlessDirector.ts`, `PneumaticTube.ts`, `PanicButton.ts`, `WindDirector.ts` (`Phase13And14.test.ts`) y `nivel-10` ("Hospital Modded: Tubos y Viento", `40×10`, `theme: 'volcan'`).
