import type Phaser from 'phaser';
import { TILE_SIZE } from '../config/constants';

/**
 * Dibuja iconos vectoriales reconocibles (36x36) para cada ítem del hospital.
 */
export function drawItemArtwork(g: Phaser.GameObjects.Graphics, key: string, size: number): void {
  const c = size / 2;

  // Fondo circular semitransparente para legibilidad sobre cualquier suelo
  g.fillStyle(0x0b1320, 0.82);
  g.fillCircle(c, c, c - 1);
  g.lineStyle(1.5, 0xffffff, 0.55);
  g.strokeCircle(c, c, c - 1.5);

  switch (key) {
    case 'item-gasas': {
      // Cuadrado de gasa blanca con trama cruzada
      g.fillStyle(0xf8f9fa, 1);
      g.fillRoundedRect(c - 9, c - 9, 18, 18, 3);
      g.lineStyle(1, 0xb2bec3, 0.9);
      g.lineBetween(c - 7, c - 3, c + 7, c - 3);
      g.lineBetween(c - 7, c + 3, c + 7, c + 3);
      g.lineBetween(c - 3, c - 7, c - 3, c + 7);
      g.lineBetween(c + 3, c - 7, c + 3, c + 7);
      break;
    }
    case 'item-venda': {
      // Rollo de venda blanco con cruz roja médica
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(c - 10, c - 7, 20, 14, 5);
      g.lineStyle(1.5, 0xd0d7de, 1);
      g.strokeRoundedRect(c - 10, c - 7, 20, 14, 5);
      g.fillStyle(0xe74c3c, 1);
      g.fillRect(c - 2, c - 5, 4, 10);
      g.fillRect(c - 5, c - 2, 10, 4);
      break;
    }
    case 'item-vial': {
      // Frasco morado con tapón blanco y brillo
      g.fillStyle(0xeceff1, 1);
      g.fillRect(c - 4, c - 11, 8, 4);
      g.fillStyle(0x9b59b6, 1);
      g.fillRoundedRect(c - 7, c - 7, 14, 16, 4);
      g.fillStyle(0xd2b4de, 0.9);
      g.fillRect(c - 4, c - 4, 3, 9);
      break;
    }
    case 'item-jeringa': {
      // Jeringa con émbolo, cuerpo con líquido y aguja
      g.lineStyle(2, 0xeceff1, 1);
      g.lineBetween(c - 10, c + 10, c - 5, c + 5); // émbolo
      g.lineBetween(c - 12, c + 8, c - 8, c + 12);
      g.fillStyle(0xbb8fce, 1);
      g.fillRoundedRect(c - 6, c - 6, 12, 12, 2);
      g.lineStyle(2, 0xffffff, 1);
      g.strokeRoundedRect(c - 6, c - 6, 12, 12, 2);
      g.lineBetween(c + 5, c - 5, c + 11, c - 11); // aguja
      break;
    }
    case 'item-anestesia': {
      // Tanque de gas azul con válvula
      g.fillStyle(0x3498db, 1);
      g.fillRoundedRect(c - 6, c - 5, 12, 15, 4);
      g.fillStyle(0xf1c40f, 1);
      g.fillRect(c - 3, c - 10, 6, 5);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(c, c + 2, 3);
      break;
    }
    case 'item-sabanas': {
      // Pila de sábanas dobladas turquesa/blanco
      g.fillStyle(0x76d7c4, 1);
      g.fillRoundedRect(c - 10, c + 1, 20, 7, 2);
      g.fillStyle(0xe8f8f5, 1);
      g.fillRoundedRect(c - 10, c - 5, 20, 7, 2);
      g.fillStyle(0xa3e4d7, 1);
      g.fillRoundedRect(c - 9, c - 9, 18, 5, 2);
      break;
    }
    case 'item-mopa': {
      // Palo de madera + flecos de mopa
      g.lineStyle(3, 0xc87f3a, 1);
      g.lineBetween(c - 7, c - 10, c + 3, c + 4);
      g.fillStyle(0x5dade2, 1);
      g.fillEllipse(c + 4, c + 7, 14, 8);
      g.lineStyle(1.5, 0xd6eaf8, 1);
      g.lineBetween(c, c + 6, c - 2, c + 10);
      g.lineBetween(c + 4, c + 6, c + 4, c + 11);
      g.lineBetween(c + 8, c + 6, c + 10, c + 10);
      break;
    }
    case 'item-instrumental_sucio':
    case 'item-instrumental_mojado':
    case 'item-instrumental_limpio': {
      // Bandeja quirúrgica plateada + estado (manchas rojas / gotas azules / destellos dorados)
      g.fillStyle(0xbdc3c7, 1);
      g.fillRoundedRect(c - 10, c - 6, 20, 12, 3);
      g.lineStyle(2, 0x2c3e50, 1);
      g.lineBetween(c - 6, c - 2, c + 6, c + 2);
      g.lineBetween(c - 6, c + 2, c + 6, c - 2);
      if (key === 'item-instrumental_sucio') {
        g.fillStyle(0xc0392b, 0.95);
        g.fillCircle(c - 4, c + 1, 3.5);
        g.fillCircle(c + 4, c - 2, 3);
      } else if (key === 'item-instrumental_mojado') {
        g.fillStyle(0x3498db, 0.95);
        g.fillCircle(c - 5, c - 5, 2.5);
        g.fillCircle(c + 5, c + 4, 2.5);
        g.fillCircle(c + 1, c - 6, 2);
      } else {
        g.fillStyle(0xf1c40f, 1);
        g.fillCircle(c - 7, c - 7, 2.5);
        g.fillCircle(c + 7, c - 6, 2.5);
        g.fillStyle(0x2ecc71, 1);
        g.fillCircle(c + 7, c + 6, 2.5);
      }
      break;
    }
    case 'item-desfibrilador': {
      // Maletín rojo con rayo amarillo
      g.fillStyle(0xe74c3c, 1);
      g.fillRoundedRect(c - 10, c - 8, 20, 16, 3);
      g.lineStyle(2, 0xf1c40f, 1);
      g.lineBetween(c + 2, c - 6, c - 3, c);
      g.lineBetween(c - 3, c, c + 2, c);
      g.lineBetween(c + 2, c, c - 2, c + 6);
      break;
    }
    case 'item-residuo': {
      // Bolsa de basura gris con líneas verdes de olor
      g.fillStyle(0x636e72, 1);
      g.fillCircle(c, c + 3, 8);
      g.fillRect(c - 4, c - 7, 8, 4);
      g.lineStyle(1.5, 0x2ecc71, 0.9);
      g.lineBetween(c - 5, c - 10, c - 3, c - 13);
      g.lineBetween(c + 4, c - 10, c + 6, c - 13);
      break;
    }
    default: {
      g.fillStyle(0xffffff, 1);
      g.fillCircle(c, c, 7);
    }
  }
}

/**
 * Dibuja un pictograma descriptivo sobre el tile 64x64 de cada estación.
 */
export function drawStationArtwork(g: Phaser.GameObjects.Graphics, stationChar: string): void {
  const c = TILE_SIZE / 2;

  switch (stationChar) {
    case 'B': {
      // Cama de hospital: cabecera, almohada blanca y manta
      g.fillStyle(0xeceff1, 0.92);
      g.fillRoundedRect(12, 10, TILE_SIZE - 24, 12, 4); // almohada
      g.fillStyle(0xffffff, 0.25);
      g.fillRoundedRect(10, 24, TILE_SIZE - 20, 28, 4); // manta
      break;
    }
    case 'R': {
      // Mostrador de triaje: monitor + portapapeles
      g.fillStyle(0x0e1726, 0.7);
      g.fillRoundedRect(14, 14, 20, 14, 2);
      g.fillStyle(0x2ec4b6, 0.9);
      g.fillRect(16, 16, 16, 10);
      g.fillStyle(0xf8f9fa, 0.9);
      g.fillRect(38, 16, 12, 16);
      break;
    }
    case 'G': {
      // Dispensador de gasas
      g.fillStyle(0xf8f9fa, 0.85);
      g.fillRoundedRect(c - 12, c - 12, 24, 24, 3);
      g.lineStyle(1, 0x7f8c8d, 0.7);
      g.lineBetween(c - 10, c, c + 10, c);
      g.lineBetween(c, c - 10, c, c + 10);
      break;
    }
    case 'P': {
      // Farmacia (vial)
      g.fillStyle(0xeceff1, 0.9);
      g.fillRect(c - 5, 14, 10, 6);
      g.fillStyle(0xd2b4de, 0.9);
      g.fillRoundedRect(c - 10, 20, 20, 26, 5);
      break;
    }
    case 'K': {
      // Mesa de curación (cruz roja)
      g.fillStyle(0xffffff, 0.85);
      g.fillRoundedRect(c - 14, c - 10, 28, 20, 4);
      g.fillStyle(0xe74c3c, 1);
      g.fillRect(c - 3, c - 7, 6, 14);
      g.fillRect(c - 7, c - 3, 14, 6);
      break;
    }
    case 'J': {
      // Preparación (jeringa diagonal)
      g.lineStyle(3, 0xffffff, 0.9);
      g.lineBetween(18, 46, 46, 18);
      g.fillStyle(0xd2b4de, 0.9);
      g.fillCircle(c, c, 7);
      break;
    }
    case 'L': {
      // Lavabo con agua azul y grifo
      g.fillStyle(0x85c1e9, 0.85);
      g.fillRoundedRect(14, 18, TILE_SIZE - 28, TILE_SIZE - 30, 6);
      g.fillStyle(0xd0d7de, 1);
      g.fillRect(c - 3, 10, 6, 12);
      break;
    }
    case 'A': {
      // Autoclave con compuerta redonda
      g.lineStyle(3, 0xeceff1, 0.9);
      g.strokeCircle(c, c, 15);
      g.fillStyle(0xf1c40f, 1);
      g.fillCircle(TILE_SIZE - 14, 14, 4);
      break;
    }
    case 'Q': {
      // Mesa quirúrgica con foco cenital
      g.lineStyle(2, 0x85c1e9, 0.85);
      g.strokeCircle(c, c, 16);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(c, c, 6);
      break;
    }
    case 'X': {
      // Rayos X: monitor con costillas
      g.fillStyle(0x0b1320, 0.85);
      g.fillRoundedRect(14, 12, TILE_SIZE - 28, TILE_SIZE - 24, 4);
      g.lineStyle(2, 0x2ecc71, 0.9);
      g.lineBetween(c, 18, c, 46);
      g.lineBetween(c - 10, 24, c + 10, 24);
      g.lineBetween(c - 10, 32, c + 10, 32);
      g.lineBetween(c - 8, 40, c + 8, 40);
      break;
    }
    case 'M': {
      // Armario de limpieza
      g.lineStyle(2, 0xffffff, 0.7);
      g.lineBetween(c, 10, c, TILE_SIZE - 10);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(c - 5, c, 2.5);
      g.fillCircle(c + 5, c, 2.5);
      break;
    }
    case 'N': {
      // Dispensador de anestesia
      g.fillStyle(0x85c1e9, 0.9);
      g.fillRoundedRect(c - 8, 18, 16, 28, 5);
      g.fillStyle(0xf1c40f, 1);
      g.fillRect(c - 4, 12, 8, 6);
      break;
    }
    case 'U': {
      // Cuadro eléctrico (rayo)
      g.lineStyle(3, 0xffeb3b, 1);
      g.lineBetween(c + 4, 14, c - 6, c);
      g.lineBetween(c - 6, c, c + 4, c);
      g.lineBetween(c + 4, c, c - 4, 50);
      break;
    }
    case 'F': {
      // Desfibrilador (corazón + rayo)
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(c - 6, c - 4, 7);
      g.fillCircle(c + 6, c - 4, 7);
      g.fillTriangle(c - 13, c - 2, c + 13, c - 2, c, c + 13);
      break;
    }
    case 'H': {
      // Nevera con copo de nieve y manija
      g.lineStyle(2, 0xffffff, 0.9);
      g.lineBetween(c, 16, c, 48);
      g.lineBetween(16, c, 48, c);
      g.lineBetween(21, 21, 43, 43);
      g.lineBetween(43, 21, 21, 43);
      g.fillStyle(0xffffff, 0.95);
      g.fillRect(TILE_SIZE - 14, 20, 3, 24);
      break;
    }
    case 'Z': {
      // Contenedor de basura con tapa y ranuras
      g.fillStyle(0xd0d7de, 0.9);
      g.fillRect(16, 14, TILE_SIZE - 32, 5);
      g.lineStyle(2, 0xbdc3c7, 0.85);
      g.strokeRect(18, 21, TILE_SIZE - 36, 28);
      g.lineBetween(26, 25, 26, 45);
      g.lineBetween(32, 25, 32, 45);
      g.lineBetween(38, 25, 38, 45);
      break;
    }
    case 'Y': {
      // Máquina de cápsulas locas (domo + estrella)
      g.fillStyle(0xf1c40f, 0.9);
      g.fillCircle(c, c - 4, 11);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(c - 4, c - 8, 3);
      g.fillRect(c - 10, c + 8, 20, 8);
      break;
    }
    case 'V': {
      // Tubo neumático circular con flecha
      g.lineStyle(3, 0xaed6f1, 0.95);
      g.strokeCircle(c, c, 15);
      g.lineStyle(2, 0xf1c40f, 1);
      g.lineBetween(c - 7, c, c + 7, c);
      g.lineBetween(c + 2, c - 5, c + 7, c);
      g.lineBetween(c + 2, c + 5, c + 7, c);
      break;
    }
    case 'S': {
      // Botón rojo de pánico
      g.fillStyle(0x1c2833, 0.9);
      g.fillRoundedRect(14, 14, TILE_SIZE - 28, TILE_SIZE - 28, 6);
      g.fillStyle(0xff5a5f, 1);
      g.fillCircle(c, c, 13);
      g.lineStyle(2, 0xffffff, 0.85);
      g.strokeCircle(c, c, 13);
      break;
    }
    default:
      break;
  }
}
