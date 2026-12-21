import Phaser from 'phaser';
import { TILE_SIZE, PLAYER_COLORS } from '../config/constants';
import type { LevelTheme } from '../levels/types';
import { drawItemArtwork, drawStationArtwork } from './IconArt';

export interface ThemePalette {
  background: number;
  floorBg: number;
  floorGrid: number;
  wallBg: number;
  wallBorder: number;
  voidBg: number;
  voidAccent: number;
}

export const THEME_PALETTES: Record<LevelTheme, ThemePalette> = {
  hospital: {
    background: 0x0e1726,
    floorBg: 0x111c2e,
    floorGrid: 0x182840,
    wallBg: 0x223048,
    wallBorder: 0x3d5475,
    voidBg: 0x05080f,
    voidAccent: 0x1a253a,
  },
  calor: {
    background: 0x3b2010,
    floorBg: 0xc99663,
    floorGrid: 0xb07d4b,
    wallBg: 0x7f4924,
    wallBorder: 0x562f14,
    voidBg: 0x291509,
    voidAccent: 0xe67e22,
  },
  fabrica: {
    background: 0x14171d,
    floorBg: 0x3b4252,
    floorGrid: 0x2e3440,
    wallBg: 0x242933,
    wallBorder: 0xf1c40f,
    voidBg: 0x090b10,
    voidAccent: 0x4c566a,
  },
  espacio: {
    background: 0x040714,
    floorBg: 0xcfd8dc,
    floorGrid: 0x90a4ae,
    wallBg: 0x263238,
    wallBorder: 0x00e5ff,
    voidBg: 0x02040a,
    voidAccent: 0xffffff,
  },
  volcan: {
    background: 0x210906,
    floorBg: 0x3b2624,
    floorGrid: 0x291817,
    wallBg: 0x1a0e0d,
    wallBorder: 0xff5722,
    voidBg: 0xd84315,
    voidAccent: 0xffab00,
  },
  artico: {
    background: 0x0a2236,
    floorBg: 0xb8dde8,
    floorGrid: 0x8ec1d4,
    wallBg: 0x2c5e7a,
    wallBorder: 0xe0f7fa,
    voidBg: 0x071a2b,
    voidAccent: 0x81ecec,
  },
};

/**
 * Paleta para los distintos tipos de celdas/estaciones (leyenda NIVELES.md).
 */
export const STATION_COLORS: Record<string, { bg: number; border: number; label: string }> = {
  wall: { bg: 0x223048, border: 0x3d5475, label: '' },
  floor: { bg: 0x111c2e, border: 0x182840, label: '' },
  'station-D': { bg: 0x34495e, border: 0x5d6d7e, label: 'D' }, // Puerta entrada
  'station-R': { bg: 0x2980b9, border: 0x5dade2, label: 'R' }, // Triaje
  'station-B': { bg: 0x16a085, border: 0x48c9b0, label: 'B' }, // Cama
  'station-E': { bg: 0x27ae60, border: 0x58d68d, label: 'E' }, // Salida altas
  'station-C': { bg: 0x7f8c8d, border: 0xbdc3c7, label: 'C' }, // Encimera
  'station-G': { bg: 0xe67e22, border: 0xf39c12, label: 'G' }, // Gasas
  'station-P': { bg: 0x8e44ad, border: 0xbb8fce, label: 'P' }, // Farmacia / Viales
  'station-K': { bg: 0xd35400, border: 0xe59866, label: 'K' }, // Curación (gasas->venda)
  'station-J': { bg: 0x9b59b6, border: 0xd2b4de, label: 'J' }, // Preparación (vial->jeringa)
  'station-T': { bg: 0x1abc9c, border: 0xa3e4d7, label: 'T' }, // Camilla
  'station-X': { bg: 0x2c3e50, border: 0x3498db, label: 'X' }, // Rayos X
  'station-M': { bg: 0x1abc9c, border: 0x16a085, label: 'M' }, // Armario limpieza
  'station-L': { bg: 0x2980b9, border: 0x7fb3d5, label: 'L' }, // Lavabo
  'station-A': { bg: 0xc0392b, border: 0xe74c3c, label: 'A' }, // Autoclave
  'station-Q': { bg: 0x17202a, border: 0x2e4053, label: 'Q' }, // Mesa quirúrgica
  'station-N': { bg: 0x34495e, border: 0x85929e, label: 'N' }, // Anestesia
  'station-F': { bg: 0xe74c3c, border: 0xf1948a, label: 'F' }, // Desfibrilador
  'station-U': { bg: 0xf39c12, border: 0xf7dc6f, label: 'U' }, // Cuadro eléctrico
};

export const STATION_VARIANT_DEFINITIONS: Record<string, { bg: number; border: number; innerBorder?: number; stripe?: boolean }> = {
  // Curación K
  'station-K-activa': { bg: 0xe67e22, border: 0xf39c12, innerBorder: 0xffffff, stripe: true },
  // Preparación J
  'station-J-activa': { bg: 0xaf7ac5, border: 0xd2b4de, innerBorder: 0xffffff, stripe: true },
  // Lavabo L
  'station-L-activa': { bg: 0x3498db, border: 0x85c1e9, innerBorder: 0xffffff, stripe: true },
  // Cama B
  'station-B-sucia': { bg: 0x4a4031, border: 0x6e5c46, innerBorder: 0x3d3224 },
  'station-B-muy_sucia': { bg: 0x3a2e1f, border: 0x5c4028, innerBorder: 0x2ecc71, stripe: true },
  'station-B-asignada': { bg: 0x16a085, border: 0xf1c40f, innerBorder: 0xf39c12 },
  'station-B-ocupada': { bg: 0x117864, border: 0x48c9b0, innerBorder: 0xa2d9ce },
  // Autoclave A
  'station-A-vacio': { bg: 0x922b21, border: 0xc0392b },
  'station-A-esterilizando': { bg: 0xd35400, border: 0xf39c12, innerBorder: 0xffeb3b, stripe: true },
  'station-A-listo': { bg: 0x27ae60, border: 0x2ecc71, innerBorder: 0xa9dfbf },
  'station-A-contaminado': { bg: 0x641e16, border: 0xe74c3c, innerBorder: 0xc0392b },
  // Cuadro eléctrico U
  'station-U-normal': { bg: 0xf39c12, border: 0xf7dc6f },
  'station-U-averia': { bg: 0xd35400, border: 0xe74c3c, innerBorder: 0xff5722, stripe: true },
  'station-U-reparando': { bg: 0xe67e22, border: 0xf1c40f, innerBorder: 0xffffff },
  // Desfibrilador F
  'station-F-descargado': { bg: 0x78281f, border: 0x922b21 },
  'station-F-cargando': { bg: 0xd4ac0d, border: 0xf1c40f, innerBorder: 0xffffff, stripe: true },
  'station-F-cargado': { bg: 0x229954, border: 0x2ecc71, innerBorder: 0xa9dfbf },
  // Cirugía Q
  'station-Q-activa': { bg: 0x212f3d, border: 0x3498db, innerBorder: 0x5dade2, stripe: true },
  // Rayos X X
  'station-X-activa': { bg: 0x1a5276, border: 0x2ecc71, innerBorder: 0x58d68d, stripe: true },
  // Triaje R
  'station-R-activa': { bg: 0x1f618d, border: 0x5499c7, innerBorder: 0xaed6f1 },
  // Nevera H y Contenedor Z (Fase 10)
  'station-H': { bg: 0x5dade2, border: 0xd6eaf8, innerBorder: 0xffffff },
  'station-H-escarcha': { bg: 0x85c1e9, border: 0xffffff, innerBorder: 0xd6eaf8, stripe: true },
  'station-Z': { bg: 0x4d5656, border: 0x7f8c8d, innerBorder: 0x2c3e50 },
  'station-Z-abierto': { bg: 0x626567, border: 0xf1c40f, innerBorder: 0x2c3e50 },
  // Máquina de cápsulas locas Y (Fase 12)
  'station-Y': { bg: 0x6c3483, border: 0xbb8fce, innerBorder: 0xf1c40f },
  'station-Y-listo': { bg: 0x8e44ad, border: 0xf1c40f, innerBorder: 0xffffff, stripe: true },
  // Tubo neumático V y Botón de pánico S (Fase 14)
  'station-V': { bg: 0x1b4f72, border: 0x5dade2, innerBorder: 0xaed6f1 },
  'station-S': { bg: 0x922b21, border: 0xff5a5f, innerBorder: 0xffffff },
  'station-S-cooldown': { bg: 0x424949, border: 0x7f8c8d, innerBorder: 0x2c3e50 },
};

export const ITEM_COLORS: Record<string, number> = {
  'item-gasas': 0xfcf3cf,
  'item-vial': 0xbb8fce,
  'item-venda': 0xf9e79f,
  'item-jeringa': 0xd2b4de,
  'item-anestesia': 0x85c1e9,
  'item-sabanas': 0xa2d9ce,
  'item-mopa': 0xedbb99,
  'item-instrumental_limpio': 0x58d68d,
  'item-instrumental_sucio': 0xec7063,
  'item-instrumental_mojado': 0x5dade2,
  'item-desfibrilador': 0xf1948a,
  'item-residuo': 0x7f8c8d,
};

/**
 * Genera texturas procedimentales para los elementos del mundo y los ítems.
 * Garantiza que existan en this.textures tras ejecutarse en PreloadScene.
 */
export function generatePlaceholderTextures(scene: Phaser.Scene): void {
  // 1. Texturas de suelo, paredes y estaciones (64x64)
  for (const [key, conf] of Object.entries(STATION_COLORS)) {
    if (scene.textures.exists(key)) continue;

    const g = scene.make.graphics({ x: 0, y: 0 });
    // Fondo
    g.fillStyle(conf.bg, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

    // Borde
    g.lineStyle(key === 'floor' ? 1 : 2, conf.border, 1);
    g.strokeRect(1, 1, TILE_SIZE - 2, TILE_SIZE - 2);

    // Detalle decorativo interior + pictograma descriptivo para estaciones
    if (key.startsWith('station-')) {
      g.lineStyle(1, conf.border, 0.6);
      g.strokeRect(6, 6, TILE_SIZE - 12, TILE_SIZE - 12);
      const ch = key.slice('station-'.length);
      if (ch.length === 1) drawStationArtwork(g, ch);
    } else if (key === 'wall') {
      g.lineStyle(1, 0x1b263b, 1);
      g.strokeRect(4, 4, TILE_SIZE - 8, TILE_SIZE - 8);
    }

    g.generateTexture(key, TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  // 1b. Texturas de variantes de estación (T-41)
  for (const [key, conf] of Object.entries(STATION_VARIANT_DEFINITIONS)) {
    if (scene.textures.exists(key)) continue;

    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(conf.bg, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

    g.lineStyle(2, conf.border, 1);
    g.strokeRect(1, 1, TILE_SIZE - 2, TILE_SIZE - 2);

    if (conf.innerBorder) {
      g.lineStyle(1, conf.innerBorder, 0.8);
      g.strokeRect(5, 5, TILE_SIZE - 10, TILE_SIZE - 10);
    }

    if (conf.stripe) {
      g.lineStyle(1, 0xffffff, 0.25);
      g.lineBetween(10, TILE_SIZE - 10, TILE_SIZE - 10, 10);
      g.lineBetween(18, TILE_SIZE - 10, TILE_SIZE - 10, 18);
    }

    const parts = key.split('-');
    if (parts[0] === 'station' && parts[1] && parts[1].length === 1) {
      drawStationArtwork(g, parts[1]);
    }

    g.generateTexture(key, TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  // 1c. Texturas desaturadas/deshabilitadas para estaciones (station-*-disabled) (T-41)
  for (const key of Object.keys(STATION_COLORS)) {
    if (!key.startsWith('station-')) continue;
    const disabledKey = `${key}-disabled`;
    if (scene.textures.exists(disabledKey)) continue;

    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x232931, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

    g.lineStyle(2, 0x393e46, 1);
    g.strokeRect(1, 1, TILE_SIZE - 2, TILE_SIZE - 2);

    g.lineStyle(1, 0x2e353d, 0.6);
    g.strokeRect(6, 6, TILE_SIZE - 12, TILE_SIZE - 12);

    g.generateTexture(disabledKey, TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  // 2. Texturas de iconos de ítems (36x36 ilustrados para describir cada objeto)
  const itemSize = 36;
  for (const key of Object.keys(ITEM_COLORS)) {
    if (scene.textures.exists(key)) continue;

    const g = scene.make.graphics({ x: 0, y: 0 });
    drawItemArtwork(g, key, itemSize);
    g.generateTexture(key, itemSize, itemSize);
    g.destroy();
  }

  // 3. Texturas para jugadores P1..P4
  const playerSize = 44;
  PLAYER_COLORS.forEach((color, idx) => {
    const key = `player-${idx + 1}`;
    if (scene.textures.exists(key)) return;

    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(color, 1);
    g.fillCircle(playerSize / 2, playerSize / 2, playerSize / 2 - 2);

    // Borde blanco
    g.lineStyle(3, 0xffffff, 1);
    g.strokeCircle(playerSize / 2, playerSize / 2, playerSize / 2 - 2);

    // Indicador frontal (pequeño punto/cono arriba)
    g.fillStyle(0xffffff, 1);
    g.fillCircle(playerSize / 2, 8, 4);

    g.generateTexture(key, playerSize, playerSize);
    g.destroy();
  });

  // 4. Texturas para pacientes (leves y graves)
  const patientSize = 40;
  if (!scene.textures.exists('patient-leve')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x3498db, 1);
    g.fillCircle(patientSize / 2, patientSize / 2, patientSize / 2 - 2);
    g.lineStyle(2, 0xffffff, 1);
    g.strokeCircle(patientSize / 2, patientSize / 2, patientSize / 2 - 2);
    // Cruz médica blanca
    g.fillStyle(0xffffff, 1);
    g.fillRect(patientSize / 2 - 2, 8, 4, patientSize - 16);
    g.fillRect(8, patientSize / 2 - 2, patientSize - 16, 4);
    g.generateTexture('patient-leve', patientSize, patientSize);
    g.destroy();
  }

  if (!scene.textures.exists('patient-grave')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xe74c3c, 1);
    g.fillCircle(patientSize / 2, patientSize / 2, patientSize / 2 - 2);
    g.lineStyle(2, 0xffffff, 1);
    g.strokeCircle(patientSize / 2, patientSize / 2, patientSize / 2 - 2);
    // Cruz médica blanca
    g.fillStyle(0xffffff, 1);
    g.fillRect(patientSize / 2 - 2, 8, 4, patientSize - 16);
    g.fillRect(8, patientSize / 2 - 2, patientSize - 16, 4);
    g.generateTexture('patient-grave', patientSize, patientSize);
    g.destroy();
  }

  if (!scene.textures.exists('icon-stretcher')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x1abc9c, 1);
    g.fillRoundedRect(2, 6, 28, 16, 3);
    g.lineStyle(2, 0xffffff, 1);
    g.strokeRoundedRect(2, 6, 28, 16, 3);
    g.generateTexture('icon-stretcher', 32, 28);
    g.destroy();
  }

  // 5. Textura completa para camilla 2x1 (112x50)
  if (!scene.textures.exists('stretcher-body')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    // Marco metálico exterior
    g.fillStyle(0x546e7a, 1);
    g.fillRoundedRect(2, 2, 108, 46, 6);
    g.lineStyle(2, 0xb0bec5, 1);
    g.strokeRoundedRect(2, 2, 108, 46, 6);

    // Colchón médico turquesa
    g.fillStyle(0x1abc9c, 1);
    g.fillRoundedRect(8, 8, 96, 34, 4);

    // Almohada blanca a la izquierda
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(12, 12, 20, 26, 3);

    // Ruedas / esquinas oscuras
    g.fillStyle(0x263238, 1);
    g.fillCircle(6, 6, 3);
    g.fillCircle(106, 6, 3);
    g.fillCircle(6, 44, 3);
    g.fillCircle(106, 44, 3);

    g.generateTexture('stretcher-body', 112, 50);
    g.destroy();
  }

  // 6. Textura para charco de derrame (48x32)
  if (!scene.textures.exists('spill-puddle')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x3498db, 0.7);
    g.fillEllipse(24, 16, 22, 13);
    g.lineStyle(2, 0x85c1e9, 0.9);
    g.strokeEllipse(24, 16, 22, 13);
    g.generateTexture('spill-puddle', 48, 32);
    g.destroy();
  }

  // 7. Texturas para NPCs torpes (Fase 9, MEC-08)
  if (!scene.textures.exists('npc-becario')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x27ae60, 1);
    g.fillCircle(21, 21, 19);
    g.lineStyle(3, 0xffffff, 1);
    g.strokeCircle(21, 21, 19);
    g.fillStyle(0xffffff, 1);
    g.fillRect(15, 16, 12, 16);
    g.generateTexture('npc-becario', 42, 42);
    g.destroy();
  }

  if (!scene.textures.exists('npc-visitante')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x7f8c8d, 1);
    g.fillCircle(21, 21, 19);
    g.lineStyle(3, 0xd0d7de, 1);
    g.strokeCircle(21, 21, 19);
    g.fillStyle(0x6f4e37, 1);
    g.fillRect(26, 14, 8, 10);
    g.generateTexture('npc-visitante', 42, 42);
    g.destroy();
  }

  // 8. Texturas de escenario móvil (Fase 11, MEC-10)
  const conveyorDirs: { key: string; angle: number }[] = [
    { key: 'conveyor-right', angle: 0 },
    { key: 'conveyor-down', angle: Math.PI / 2 },
    { key: 'conveyor-left', angle: Math.PI },
    { key: 'conveyor-up', angle: -Math.PI / 2 },
  ];
  for (const dir of conveyorDirs) {
    if (scene.textures.exists(dir.key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x2c3e50, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(2, 0x5d6d7e, 1);
    g.strokeRect(2, 2, TILE_SIZE - 4, TILE_SIZE - 4);
    const cx = TILE_SIZE / 2;
    const cy = TILE_SIZE / 2;
    const cos = Math.cos(dir.angle);
    const sin = Math.sin(dir.angle);
    const rot = (x: number, y: number) => ({
      x: cx + x * cos - y * sin,
      y: cy + x * sin + y * cos,
    });
    g.lineStyle(4, 0xf1c40f, 1);
    for (const ox of [-10, 6]) {
      const p1 = rot(ox - 6, -12);
      const p2 = rot(ox + 6, 0);
      const p3 = rot(ox - 6, 12);
      g.lineBetween(p1.x, p1.y, p2.x, p2.y);
      g.lineBetween(p2.x, p2.y, p3.x, p3.y);
    }
    g.generateTexture(dir.key, TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  if (!scene.textures.exists('void-pit')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x05080f, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(1, 0x1a253a, 0.7);
    g.strokeRect(1, 1, TILE_SIZE - 2, TILE_SIZE - 2);
    g.generateTexture('void-pit', TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  if (!scene.textures.exists('platform-tile')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x34495e, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(3, 0xf39c12, 1);
    g.strokeRect(2, 2, TILE_SIZE - 4, TILE_SIZE - 4);
    g.generateTexture('platform-tile', TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  if (!scene.textures.exists('gate-open')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x1b2b44, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(2, 0x2ecc71, 0.8);
    g.strokeRect(4, 4, TILE_SIZE - 8, TILE_SIZE - 8);
    g.generateTexture('gate-open', TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  if (!scene.textures.exists('gate-closed')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x78281f, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(3, 0xe74c3c, 1);
    g.strokeRect(2, 2, TILE_SIZE - 4, TILE_SIZE - 4);
    g.lineBetween(6, 6, TILE_SIZE - 6, TILE_SIZE - 6);
    g.lineBetween(TILE_SIZE - 6, 6, 6, TILE_SIZE - 6);
    g.generateTexture('gate-closed', TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  if (!scene.textures.exists('portal-O')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x0b192e, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    g.lineStyle(4, 0x00e5ff, 1);
    g.strokeCircle(TILE_SIZE / 2, TILE_SIZE / 2, 22);
    g.lineStyle(2, 0xffffff, 0.85);
    g.strokeCircle(TILE_SIZE / 2, TILE_SIZE / 2, 13);
    g.generateTexture('portal-O', TILE_SIZE, TILE_SIZE);
    g.destroy();
  }

  // 9. Texturas temáticas por ambiente de nivel (floor-<theme>, wall-<theme>, void-pit-<theme>)
  for (const [theme, pal] of Object.entries(THEME_PALETTES)) {
    const floorKey = `floor-${theme}`;
    if (!scene.textures.exists(floorKey)) {
      const g = scene.make.graphics({ x: 0, y: 0 });
      g.fillStyle(pal.floorBg, 1);
      g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.lineStyle(1, pal.floorGrid, 0.7);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.generateTexture(floorKey, TILE_SIZE, TILE_SIZE);
      g.destroy();
    }

    const wallKey = `wall-${theme}`;
    if (!scene.textures.exists(wallKey)) {
      const g = scene.make.graphics({ x: 0, y: 0 });
      g.fillStyle(pal.wallBg, 1);
      g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.lineStyle(3, pal.wallBorder, 1);
      g.strokeRect(2, 2, TILE_SIZE - 4, TILE_SIZE - 4);
      g.generateTexture(wallKey, TILE_SIZE, TILE_SIZE);
      g.destroy();
    }

    const voidKey = `void-pit-${theme}`;
    if (!scene.textures.exists(voidKey)) {
      const g = scene.make.graphics({ x: 0, y: 0 });
      g.fillStyle(pal.voidBg, 1);
      g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.fillStyle(pal.voidAccent, 0.6);
      g.fillCircle(16, 20, 2);
      g.fillCircle(44, 42, 2);
      g.lineStyle(1, pal.voidAccent, 0.35);
      g.strokeRect(1, 1, TILE_SIZE - 2, TILE_SIZE - 2);
      g.generateTexture(voidKey, TILE_SIZE, TILE_SIZE);
      g.destroy();
    }
  }
}
