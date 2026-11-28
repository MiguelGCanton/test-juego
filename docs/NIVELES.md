# Niveles — Código Caos

> **Solo diseño.** Los datos están listos para ser convertidos a `LevelData` (ver [src/levels/types.ts](../src/levels/types.ts)). Rejilla 20×10 celdas de 64 px (1280×640). El HUD ocupa los 80 px superiores. Coordenadas `(col, fila)` desde 0 arriba-izquierda.

## Leyenda del layout
| Char | Elemento | Mecánica |
|---|---|---|
| `#` | Pared | — |
| `.` | Suelo libre | — |
| `1`-`4` | Spawn de jugador P1..P4 (suelo) | Base |
| `D` | Puerta de ingreso de pacientes (spawn) | MEC-01 |
| `R` | Mostrador de triaje | MEC-01 |
| `B` | Cama | MEC-01/04 |
| `E` | Salida de altas | MEC-01 |
| `C` | Encimera (almacena 1 ítem) | MEC-02 |
| `G` | Dispensador de gasas | MEC-02 |
| `P` | Farmacia (dispensador de viales) | MEC-02 |
| `K` | Estación de curación (gasas→venda) | MEC-02 |
| `J` | Mesa de preparación (vial→jeringa) | MEC-02 |
| `T` | Posición inicial de la camilla | MEC-03 |
| `X` | Rayos X | MEC-01/03 |
| `M` | Armario de limpieza (sábanas / mopa) | MEC-04/05 |
| `L` | Lavabo de instrumental | MEC-04 |
| `A` | Autoclave | MEC-04 |
| `Q` | Mesa quirúrgica (ocupa 2 celdas contiguas `QQ`) | MEC-04 |
| `N` | Dispensador de anestesia | MEC-02 |
| `F` | Desfibrilador | MEC-05 |
| `U` | Cuadro eléctrico | MEC-05 |
| `W` | Mampara de obra (bloquea) | MEC-07 |
| `~` | Suelo inundado (transitable, ×0.6) | MEC-07 |
| `H` | Nevera (encimera con deterioro ×0) | MEC-09 |
| `Z` | Contenedor de residuos | MEC-09 |
| `>` `<` `^` `v` | Cinta transportadora (dirección) | MEC-10 |
| `=` | Plataforma móvil (posición inicial) | MEC-10 |
| `_` | Foso / vacío (solo transitable con plataforma encima) | MEC-10 |
| `|` | Puerta automática (abre/cierra por ciclo) | MEC-10 |
| `Y` | Máquina de cápsulas locas (power-ups) | MEC-11 |
| `O` | Portal teletransportador | MEC-12 |
| `V` | Tubo neumático (envía ítems entre salas) | MEC-13 |
| `S` | Botón de pánico (congela paciencia y NPCs) | MEC-13 |

Reglas de validez (validar en el `LevelLoader`): 10 filas × 20 columnas exactas; perímetro `#` salvo `D`; exactamente 4 spawns; al menos 1 `D`, `R`, `E`, `T`; todas las celdas transitables alcanzables desde un spawn; puertas/pasillos de la camilla ≥ 2 celdas de ancho.

---

## Nivel 1 — "Urgencias: Turno de Noche" (`nivel-1`)
**Propósito:** tutorial jugable. Introduce MEC-01, MEC-02, MEC-03 (solo con Rayos X) y la limpieza de camas de MEC-04. **Sin eventos de caos.** Pensado para 1–4 jugadores.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B.....G.G.P.P.#
r2   #..................#
r3   #...C.C.........K..#
r4   D..R...12.......J..#
r5   D..R...34.......J..#
r6   #...C.C.........K..#
r7   #..................#
r8   #M..T......X......E#
r9   ####################
```

- **Flujo espacial:** entrada (izquierda) → triaje (`R`) → camas arriba (`B` ×3) → suministros arriba a la derecha (`G`,`P`) → estaciones `K`/`J` en columna central-derecha → Rayos X abajo → salida abajo a la derecha.
- **Camas:** (1,1), (3,1), (5,1). Solo 3 camas ⇒ presión de limpieza.
- **Dolencias:** `herida` (peso 5), `fiebre` (peso 4), `fractura` (peso 2).
- **Parámetros:** duración **180 s**, `maxPatients` 4, intervalo de pedidos **[14, 22] s**, estrellas **[300, 700, 1100]**, eventos `[]`.
- **Onboarding sugerido:** primeros 2 pacientes fijos (`herida`, luego `fiebre`) con textos de ayuda; `fractura` no aparece antes de los 45 s.
- **Diseño intencional:** `G`/`P` lejos de `R` → recorrer el mapa; `K` y `J` agrupadas → roles naturales (cocinero de gasas / de jeringas); camilla lejos de las camas obliga a coordinarse.

```json
{
  "id": "nivel-1", "name": "Urgencias: Turno de Noche",
  "durationSec": 180, "stars": [300, 700, 1100],
  "orders": [ {"recipeId":"herida","weight":5}, {"recipeId":"fiebre","weight":4}, {"recipeId":"fractura","weight":2} ],
  "orderIntervalSec": [14, 22], "maxPatients": 4, "events": []
}
```

---

## Nivel 2 — "Planta Quirúrgica: Código Azul" (`nivel-2`)
**Propósito:** desafío completo. Usa las 5 mecánicas. El mapa está dividido en **sala general** (izquierda) y **quirófano** (derecha), conectados por una puerta de 2 celdas en la columna 12 (filas 4–5) — cuello de botella natural para la camilla.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B.B.GP.#.N.QQ##
r2   #...........#.....F#
r3   #..C.C..K.J.#......#
r4   D..R..............L#
r5   D..R...12.........A#
r6   #..C.C..34...#.....#
r7   #...........#.U....#
r8   #M..T..X...E#......#
r9   ####################
```

- **Camas:** (1,1), (3,1), (5,1), (7,1) — 4 camas.
- **Quirófano:** `Q` en (16,1)-(17,1), anestesia `N` (14,1), desfibrilador `F` (18,2), cuadro eléctrico `U` (14,7), lavabo `L` (18,4), autoclave `A` (18,5).
- **Dolencias:** `herida` (peso 3), `fiebre` (3), `fractura` (2), `cirugia` (3).
- **Parámetros:** duración **240 s**, `maxPatients` 5, intervalo **[12, 18] s**, estrellas **[500, 1100, 1700]**.
- **Eventos:**
  - `spill`: primero a los 30 s, cada [35, 50] s.
  - `blackout`: primero a los 90 s, cada [60, 80] s.
  - `codeBlue`: primero a los 120 s, cada [70, 90] s (nunca si no hay paciente en cama).
- **Diseño intencional:** el ciclo de instrumental (`Q`→`L`→`A`→`Q`) queda en el quirófano, lejos de las camas; el desfibrilador está en la esquina opuesta a las camas (carrera con el reloj del Código Azul); el apagón desactiva las estaciones justo cuando hay presión de instrumental.
- **Spawns** (7,5), (8,5), (8,6), (9,6): el equipo arranca en el centro de la sala general.

```json
{
  "id": "nivel-2", "name": "Planta Quirúrgica: Código Azul",
  "durationSec": 240, "stars": [500, 1100, 1700],
  "orders": [ {"recipeId":"herida","weight":3}, {"recipeId":"fiebre","weight":3}, {"recipeId":"fractura","weight":2}, {"recipeId":"cirugia","weight":3} ],
  "orderIntervalSec": [12, 18], "maxPatients": 5,
  "events": [
    {"type":"spill","firstAtSec":30,"everySec":[35,50]},
    {"type":"blackout","firstAtSec":90,"everySec":[60,80]},
    {"type":"codeBlue","firstAtSec":120,"everySec":[70,90]}
  ]
}
```

> En el nivel 2 los ítems `G`/`P`/`K`/`J` están en la sala general; `M`, `X` y `T` también. `E` está en (11,8), al fondo de la sala general.

## Escalado por jugadores
| Jugadores | Ajuste |
|---|---|
| 1 | Camilla al 70 % de velocidad sola; `maxPatients` −1; Código Azul exige solo 1 jugador (compresiones automáticas tras 2 s). |
| 2 | Valores base. |
| 3-4 | Intervalo de pedidos × 0.85. |

---

## Nivel 3 — "Hospital en Obras" (`nivel-3`)
**Propósito:** introducir MEC-07 sin mezclar todavía los NPC de la Fase 9 ni el deterioro de la Fase 10. El equipo aprende a leer avisos, cambiar de ruta y priorizar una estación que aparece durante la partida.

### Layout inicial
Las mamparas `W` representan obras desde el comienzo; el corredor norte se abre a los 55 s y el ala de diagnóstico se inunda a los 115 s.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B....G....W...#
r2   #..................#
r3   #...C.C..K....W....#
r4   D..R...12....W.....#
r5   D..R...34....W.....#
r6   #...C.C..J....W...#
r7   #..................#
r8   #M..T......X...E...#
r9   ####################
```

### Fases del mapa
| ID | Momento | Aviso | Cambios | Objetivo de diseño |
|---|---:|---:|---|---|
| `open-east-wing` | 55 s | 8 s | `(15,1) W→.`, `(15,2) W→.`, `(15,3) W→.`, `(15,4) W→.`, `(15,5) W→.`, `(15,6) W→.`, `(15,7) W→.` | Abre una ruta corta hacia la futura estación de cirugía. |
| `flood-diagnostic` | 115 s | 10 s | `(10,7) .→~`, `(11,7) .→~`, `(10,8) .→~` | Obliga a rodear Rayos X; la camilla puede pasar más despacio. |
| `open-surgery` | 145 s | 8 s | `(16,1) .→Q`, `(17,1) .→Q`, `(18,3) .→N`, `(18,2) .→A` | Desbloquea cirugía y su receta cuando existe `Q`; no elimina ninguna estación. |

### Parámetros
- Duración **240 s**, `maxPatients` **5**, intervalo de pedidos **[13, 19] s**.
- Estrellas **[500, 1100, 1750]**.
- Dolencias iniciales: `herida` (peso 5), `fiebre` (4), `fractura` (2). `cirugia` tiene `availableFromSec: 145`.
- Eventos de caos: `spill` a los 35 s y cada [45, 60] s; `blackout` a los 170 s y cada [65, 85] s.
- `mapPhases` usa las tres fases anteriores en orden temporal.

> Nota de implementación: las coordenadas de una fase deben transformar únicamente celdas libres o mamparas de su propia lista blanca. La transición `open-surgery` crea `QQ` y estaciones contiguas, por lo que `StationFactory` debe construirlas como una unidad lógica sin mover objetos existentes.

---

## Nivel 4 — "Hora de Visitas" (`nivel-4`)
**Propósito:** introducir MEC-08 (NPC torpes) sobre una base conocida (MEC-01…MEC-04, sin cirugía ni mapa dinámico). Hay **dos `K` y dos `J`** para que el becario tenga dónde "ayudar" sin bloquear al equipo, y encimeras repartidas para que el visitante tenga qué toquetear. Con `npcs` apagado es un nivel normal algo más holgado.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B.B....G.P.M..#
r2   #..................#
r3   #..C...C...K..K....#
r4   D..R....12.........#
r5   D..R....34.........#
r6   #..C...C...J..J....#
r7   #..................#
r8   #...T.....X.....C.E#
r9   ####################
```

- **Camas:** (1,1), (3,1), (5,1), (7,1). **Encimeras:** (3,3), (7,3), (3,6), (7,6), (16,8).
- **Dolencias:** `herida` (4), `fiebre` (4), `fractura` (2).
- **Parámetros:** duración **210 s**, `maxPatients` 4, intervalo **[14, 20] s**, estrellas **[400, 900, 1400]**.
- **Eventos:** `spill` a los 60 s y cada [50, 70] s (pocos: el visitante ya derrama café).
- **NPC:** `becario` entra a los 20 s, actúa cada [10, 16] s · `visitante` entra a los 50 s, actúa cada [12, 18] s.
- **Diseño intencional:** el becario aparece primero (amable, enseña a supervisar); el visitante llega cuando el equipo ya tiene ritmo. La salida `E` está lejos de las camas, así que acompañar al visitante cuesta un viaje: hay que decidir si compensa.

```json
{
  "id": "nivel-4", "name": "Hora de Visitas",
  "durationSec": 210, "stars": [400, 900, 1400],
  "orders": [ {"recipeId":"herida","weight":4}, {"recipeId":"fiebre","weight":4}, {"recipeId":"fractura","weight":2} ],
  "orderIntervalSec": [14, 20], "maxPatients": 4,
  "events": [ {"type":"spill","firstAtSec":60,"everySec":[50,70]} ],
  "npcs": [
    {"kind":"becario","enterAtSec":20,"actionEverySec":[10,16]},
    {"kind":"visitante","enterAtSec":50,"actionEverySec":[12,18]}
  ]
}
```

---

## Nivel 5 — "Ola de Calor" (`nivel-5`)
**Propósito:** introducir MEC-09 (deterioro) en un **ambiente de hospital de campaña en el desierto** (`theme: 'calor'`, paleta arena/terracota cálida y distribución abierta en isla central), distinto a los niveles anteriores.

```
col  01234567890123456789
r0   ####################
r1   #B.B....HUH.....B.B#
r2   #..................#
r3   #..G.P..C..C..N.F..#
r4   D..R...12..34......#
r5   D..R...............#
r6   #..K.J..Z..Z..L.A..#
r7   #..................#
r8   #M..T....X....QQ..E#
r9   ####################
```

- **Dolencias:** `herida` (3), `fiebre` (3), `fractura` (2), `cirugia` (3).
- **Parámetros:** duración **240 s**, `maxPatients` 5, intervalo **[12, 18] s**, estrellas **[550, 1200, 1800]**.
- **Eventos:** `spill` a los 40 s y cada [40, 55] s · `blackout` a los 110 s y cada [70, 90] s.
- **Deterioro:** `items`, `dirtyBeds`, `spillSpread` activos.
- **NPC:** `becario` entra a los 60 s, actúa cada [12, 18] s (sus vendas a medias también caducan).
- **Diseño intencional:** una nevera por zona invita a "preparar por adelantado" y guardar; el instrumental estéril caduca fuera del autoclave, así que hay que sincronizar `A` con la cirugía. El apagón no para el deterioro (sí la nevera sigue funcionando: decisión de legibilidad, DEC-033).

```json
{
  "id": "nivel-5", "name": "Ola de Calor",
  "durationSec": 240, "stars": [550, 1200, 1800],
  "orders": [ {"recipeId":"herida","weight":3}, {"recipeId":"fiebre","weight":3}, {"recipeId":"fractura","weight":2}, {"recipeId":"cirugia","weight":3} ],
  "orderIntervalSec": [12, 18], "maxPatients": 5,
  "events": [
    {"type":"spill","firstAtSec":40,"everySec":[40,55]},
    {"type":"blackout","firstAtSec":110,"everySec":[70,90]}
  ],
  "decay": {"items":true,"dirtyBeds":true,"spillSpread":true},
  "npcs": [ {"kind":"becario","enterAtSec":60,"actionEverySec":[12,18]} ]
}
```

> Con banderas apagadas: Nivel 4 sin `npcs` y Nivel 5 sin `decay` siguen siendo jugables (las `H` actúan como encimeras y las `Z` como papeleras).

---

## Nivel 6 — "Pasillo Exprés" (`nivel-6`)
**Propósito:** introducir MEC-10 (movimiento del escenario) de forma legible: una **plataforma móvil** cruza un foso central `_` en la fila 5 y una **cinta transportadora** larga `>>>>>>>>>>>` en la fila 7 devuelve al equipo hacia la zona de curación y Rayos X.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B.B..........E#
r2   #..................#
r3   D..R....12....C....#
r4   D..R....34..T......#
r5   #===______________.#
r6   #..................#
r7   #.>>>>>>>>>>>......#
r8   #M.G.P...C..K.J..X.#
r9   ####################
```

- **Plataforma móvil:** `rail-central` de `3×1` con origen `(1,5)`, paradas `(1,5) ↔ (15,5)`, `speedPxPerSec: 80`, `pauseAtStopSec: 2`, `mode: 'pingpong'`.
- **Dolencias:** `herida` (4), `fiebre` (4), `fractura` (3).
- **Parámetros:** duración **220 s**, `maxPatients` 4, intervalo **[13, 19] s**, estrellas **[450, 950, 1450]**.
- **Eventos:** `spill` a los 50 s y cada [45, 65] s.
- **Diseño intencional:** para llevar la camilla o los ítems rápidamente de izquierda a derecha conviene subirse a la cinta o esperar la plataforma; con `movingStage` apagado, el foso y la cinta son suelo normal `.`.

```json
{
  "id": "nivel-6", "name": "Pasillo Exprés",
  "durationSec": 220, "stars": [450, 950, 1450],
  "orders": [ {"recipeId":"herida","weight":4}, {"recipeId":"fiebre","weight":4}, {"recipeId":"fractura","weight":3} ],
  "orderIntervalSec": [13, 19], "maxPatients": 4,
  "events": [ {"type":"spill","firstAtSec":50,"everySec":[45,65]} ],
  "movingPlatforms": [
    {"id":"rail-central","origin":{"col":1,"row":5},"size":{"w":3,"h":1},"stops":[{"col":1,"row":5},{"col":15,"row":5}],"speedPxPerSec":80,"pauseAtStopSec":2,"mode":"pingpong"}
  ]
}
```

---

## Nivel 7 — "Ala de Gravedad Cero" (`nivel-7`)
**Propósito:** combinar plataformas móviles con estaciones encima (`J` y `K`) y las **habilidades locas** de MEC-11 (lanzar ítems sobre el foso `_`, cápsulas de la máquina `Y` y turnos locos).

```
col  01234567890123456789
r0   ####################
r1   #B.B..J=______.G.P.#
r2   #.....________...Y.#
r3   D..R..________..C..#
r4   D..R..===_____..X..#
r5   #.12..===_____.....#
r6   #.34.T________..E..#
r7   #B.B..________.....#
r8   #M....K=______.C...#
r9   ####################
```

- **Plataformas móviles (3 sincronizadas, `pingpong`):**
  - `plat-top` `2×1` (lleva `J` encima): `(6,1) ↔ (12,1)`, `speedPxPerSec: 70`, `pauseAtStopSec: 2.5`.
  - `plat-mid` `3×2` (puente central para jugadores y camilla): `(6,4) ↔ (11,4)`, `speedPxPerSec: 65`, `pauseAtStopSec: 2`.
  - `plat-bot` `2×1` (lleva `K` encima): `(6,8) ↔ (12,8)`, `speedPxPerSec: 70`, `pauseAtStopSec: 2.5`.
- **Máquina de cápsulas locas `Y`:** en `(18,2)` (lado derecho, junto a suministros).
- **Dolencias:** `herida` (4), `fiebre` (4), `fractura` (3).
- **Parámetros:** duración **240 s**, `maxPatients` 5, intervalo **[12, 18] s**, estrellas **[550, 1150, 1750]**, `mutators: true`.
- **Diseño intencional:** el ala izquierda tiene camas, triaje y camilla; el ala derecha tiene suministros `G`/`P`, Rayos X `X` y salida `E`. El equipo puede cruzar en `plat-mid` o **lanzar** gasas, viales, vendas y jeringas por encima del foso para evitar esperar el viaje.

```json
{
  "id": "nivel-7", "name": "Ala de Gravedad Cero",
  "durationSec": 240, "stars": [550, 1150, 1750],
  "orders": [ {"recipeId":"herida","weight":4}, {"recipeId":"fiebre","weight":4}, {"recipeId":"fractura","weight":3} ],
  "orderIntervalSec": [12, 18], "maxPatients": 5,
  "events": [],
  "mutators": true,
  "movingPlatforms": [
    {"id":"plat-top","origin":{"col":6,"row":1},"size":{"w":2,"h":1},"stops":[{"col":6,"row":1},{"col":12,"row":1}],"speedPxPerSec":70,"pauseAtStopSec":2.5,"mode":"pingpong"},
    {"id":"plat-mid","origin":{"col":6,"row":4},"size":{"w":3,"h":2},"stops":[{"col":6,"row":4},{"col":11,"row":4}],"speedPxPerSec":65,"pauseAtStopSec":2,"mode":"pingpong"},
    {"id":"plat-bot","origin":{"col":6,"row":8},"size":{"w":2,"h":1},"stops":[{"col":6,"row":8},{"col":12,"row":8}],"speedPxPerSec":70,"pauseAtStopSec":2.5,"mode":"pingpong"}
  ]
}
```

---

## Nivel 8 — "Caos Total: Turno Imposible" (`nivel-8`)
**Propósito:** gran final de campaña (Fase 13). Reúne **todo**: puertas automáticas `|`, cinta transportadora en anillo `>>>>>>v` / `<<` alrededor del quirófano, portales `O` que conectan las esquinas, cápsulas locas `Y`, deterioro (`H`/`Z`), NPCs (`becario` y `visitante`) y emergencias.

```
col  01234567890123456789
r0   ####################
r1   #B.B.B.B..#.G.P.N..#
r2   #O........|.......O#
r3   #..C.H....|..K.J.F.#
r4   D..R..12..#>>>>>>v.#
r5   D..R..34..#.....Lv.#
r6   #..C.Z....|..QQ.Av.#
r7   #.........|.....<<.#
r8   #M..T..X.E#..U..Y..#
r9   ####################
```

- **Puertas automáticas (`|` en col 10):**
  - `gate-north`: `(10,2)`, `(10,3)` — `openSec: 10`, `closedSec: 6`, `warnSec: 2`, `startOpen: true`.
  - `gate-south`: `(10,6)`, `(10,7)` — `openSec: 10`, `closedSec: 6`, `warnSec: 2`, `startOpen: false` (alternan con las norte).
- **Portales `O`:** `(1,2) ↔ (18,2)` (azul cian) — atajo instantáneo entre urgencias y suministros/quirófano.
- **Dolencias:** `herida` (3), `fiebre` (3), `fractura` (2), `cirugia` (3).
- **Parámetros:** duración **260 s**, `maxPatients` 5, intervalo **[11, 17] s**, estrellas **[700, 1450, 2200]**, `mutators: true`.
- **Eventos:** `spill` 35 s `[40,55]`, `blackout` 100 s `[65,85]`, `codeBlue` 130 s `[75,95]`.
- **Deterioro:** `items`, `dirtyBeds`, `spillSpread` activos.
- **NPC:** `becario` a los 25 s `[12,18]` · `visitante` a los 65 s `[14,20]`.

```json
{
  "id": "nivel-8", "name": "Caos Total: Turno Imposible",
  "durationSec": 260, "stars": [700, 1450, 2200],
  "orders": [ {"recipeId":"herida","weight":3}, {"recipeId":"fiebre","weight":3}, {"recipeId":"fractura","weight":2}, {"recipeId":"cirugia","weight":3} ],
  "orderIntervalSec": [11, 17], "maxPatients": 5,
  "mutators": true,
  "decay": {"items":true,"dirtyBeds":true,"spillSpread":true},
  "npcs": [
    {"kind":"becario","enterAtSec":25,"actionEverySec":[12,18]},
    {"kind":"visitante","enterAtSec":65,"actionEverySec":[14,20]}
  ],
  "events": [
    {"type":"spill","firstAtSec":35,"everySec":[40,55]},
    {"type":"blackout","firstAtSec":100,"everySec":[65,85]},
    {"type":"codeBlue","firstAtSec":130,"everySec":[75,95]}
  ],
  "autoGates": [
    {"id":"gate-north","cells":[{"col":10,"row":2},{"col":10,"row":3}],"openSec":10,"closedSec":6,"warnSec":2,"startOpen":true},
    {"id":"gate-south","cells":[{"col":10,"row":6},{"col":10,"row":7}],"openSec":10,"closedSec":6,"warnSec":2,"startOpen":false}
  ],
  "portalPairs": [
    {"a":{"col":1,"row":2},"b":{"col":18,"row":2},"color":3064998}
  ]
}
```

---

## Nivel 9 — "El Gran Atrio (3 Salas)" (`nivel-9`)
**Propósito:** nivel **triple de ancho (`60×10` celdas)** con tres habitaciones conectadas donde la cámara sigue al punto medio del equipo:
1. **Sala 1 (cols 0–19) — Urgencias:** ingreso `D`, triaje `R`, 4 camas `B`, camilla `T`, armario `M`, nevera `H` y contenedor `Z`.
2. **Sala 2 (cols 20–39) — El Atrio Central (cuarto de enmedio):** contiene suministros (`G`, `P`, `K`, `J`, `X`) y está **tapado por 4 NPCs** (2 `visitante` + 2 `becario`) además de mamparas `W` e inundaciones `~` cambiantes (`mapPhases` a los 45 s, 105 s y 175 s) que estrechan el paso y entorpecen el movimiento.
3. **Sala 3 (cols 40–59) — Quirófano y Altas:** mesa quirúrgica `QQ`, anestesia `N`, lavabo `L`, autoclave `A`, desfibrilador `F`, cuadro `U` y salida `E`.

- **Parámetros:** duración **300 s**, `maxPatients` 6, intervalo **[12, 18] s**, estrellas **[600, 1300, 2100]**.
- **Regla de rejilla ampliada:** `validateLevel` acepta cualquier ancho múltiplo de 20 columnas (`20`, `40`, `60`…).

---

## Nivel 10 — "Hospital Modded: Tubos y Viento" (`nivel-10`)
**Propósito:** estrenar MEC-13 en un mapa de **2 salas (`40×10`)** con ambiente volcánico (`theme: 'volcan'`): urgencias y camas a la izquierda, suministros y quirófano a la derecha. Los **tubos neumáticos `V`** permiten disparar vendas, jeringas o instrumental entre salas al instante; los **portales `O`** cruzan de esquina a esquina; el **botón de pánico `S`** salva situaciones límite; y las ráfagas de viento + cintas reversibles alteran el ritmo.

```
col  0123456789012345678901234567890123456789
r0   ########################################
r1   #B.B.B.B........V..#..v........G.P.N..F#
r2   #O.................#...................#
r3   #..C.H......S......#..C.....K..J.......#
r4   D..R....12.............................#
r5   D..R....34.............................#
r6   #..C.Z.............#.......QQ....L.A..O#
r7   #...............V..#..^................#
r8   #M..T......X.......#.......>>>>>>....E.#
r9   ########################################
```

- **Parámetros:** duración **260 s**, `maxPatients` 5, intervalo **[12, 18] s**, estrellas **[650, 1400, 2150]**, `windEnabled: true`.
- **Tubos neumáticos `pipePairs`:** `(16,1) → (20,3)` (de urgencias al almacén) y `(16,7) → (19,3)` / bidireccional `(20,7) ↔ (16,7)` (según `pipePairs`).
- **Portales `O`:** `(1,2) ↔ (38,6)`.
