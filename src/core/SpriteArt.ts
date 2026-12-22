/**
 * Ilustraciones procedurales en Canvas 2D (estilo party-game top-down)
 * para personajes (médicos, pacientes humanos, aliens, NPCs), ítems, camilla y estaciones.
 */

const OUTLINE = '#0e1726';

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Dibuja un médico/enfermero chibi top-down para P1..P4 (48x48).
 */
export function drawDoctorCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  accentHex: number,
  variantIdx: number
): void {
  const c = size / 2;
  const accent = hexToCss(accentHex);

  ctx.clearRect(0, 0, size, size);

  // Sombra suave en el suelo
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(c, size - 7, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo / bata médica blanca con hombros de color del jugador
  roundRectPath(ctx, c - 15, c + 1, 30, 17, 8);
  ctx.fillStyle = '#f8f9fa';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Camisa / cuello de uniforme en el pecho
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(c - 7, c + 2);
  ctx.lineTo(c + 7, c + 2);
  ctx.lineTo(c, c + 12);
  ctx.closePath();
  ctx.fill();

  // Mangas / manitas a los lados
  for (const sx of [-14, 14]) {
    ctx.beginPath();
    ctx.arc(c + sx, c + 10, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd6b0';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }

  // Estetoscopio plateado alrededor del cuello
  ctx.strokeStyle = '#607d8b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(c, c + 4, 8, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#cfd8dc';
  ctx.beginPath();
  ctx.arc(c + 5, c + 11, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cabeza redonda
  ctx.beginPath();
  ctx.arc(c, c - 6, 12.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffdfc4';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Gorro quirúrgico / peinado según jugador
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(c, c - 8, 12.5, Math.PI * 1.05, Math.PI * 1.95);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  if (variantIdx === 0) {
    // P1: gorro quirúrgico con cruz blanca
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(c - 1.5, c - 17, 3, 7);
    ctx.fillRect(c - 3.5, c - 15, 7, 3);
  } else if (variantIdx === 1) {
    // P2: banda frontal blanca + punto brillante
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(c - 9, c - 12, 18, 2.5);
  } else if (variantIdx === 2) {
    // P3: mechón alegre dorado
    ctx.fillStyle = '#ffe082';
    ctx.beginPath();
    ctx.moveTo(c - 4, c - 18);
    ctx.lineTo(c, c - 22);
    ctx.lineTo(c + 4, c - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // P4: visor/espejo frontal de médico
    ctx.fillStyle = '#e0f7fa';
    ctx.beginPath();
    ctx.arc(c, c - 13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ojos expresivos + brillo
  for (const ex of [-4.2, 4.2]) {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(c + ex, c - 4.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(c + ex - 0.7, c - 5.2, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mejillas sonrojadas
  ctx.fillStyle = 'rgba(255, 118, 117, 0.45)';
  ctx.beginPath();
  ctx.ellipse(c - 7, c - 1.5, 2.2, 1.3, 0, 0, Math.PI * 2);
  ctx.ellipse(c + 7, c - 1.5, 2.2, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sonrisa
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(c, c - 2.2, 2.6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

/**
 * Dibuja un paciente humano o alienígena (leve o grave) (48x48).
 */
export function drawPatientCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  isSevere: boolean,
  isAlien: boolean
): void {
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(c, size - 7, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bata de paciente (azul celeste para leve, roja de urgencias para grave)
  roundRectPath(ctx, c - 13, c + 2, 26, 15, 7);
  ctx.fillStyle = isSevere ? '#e74c3c' : '#5dade2';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Detalle en bata (cruz blanca si grave, lunares claros si leve)
  ctx.fillStyle = '#ffffff';
  if (isSevere) {
    ctx.fillRect(c - 1.5, c + 5, 3, 9);
    ctx.fillRect(c - 4.5, c + 8, 9, 3);
  } else {
    ctx.beginPath();
    ctx.arc(c - 5, c + 9, 1.5, 0, Math.PI * 2);
    ctx.arc(c + 5, c + 9, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isAlien) {
    // Antenas alienígenas
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(c + dir * 5, c - 15);
      ctx.quadraticCurveTo(c + dir * 9, c - 21, c + dir * 10, c - 21);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c + dir * 10, c - 21, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = isSevere ? '#ff5252' : '#f1c40f';
      ctx.fill();
      ctx.stroke();
    }

    // Cabeza ovalada verde/cian de alien
    ctx.beginPath();
    ctx.ellipse(c, c - 6, 12.5, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = isSevere ? '#7bed9f' : '#2ecc71';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Ojos grandes negros ovalados de alien con brillo
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(c + dir * 4.8, c - 6.5);
      ctx.rotate(dir * 0.25);
      ctx.fillStyle = '#0b1320';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-0.9, -1.6, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Boquita
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (isSevere) {
      ctx.arc(c, c + 0.5, 2.6, 1.1 * Math.PI, 1.9 * Math.PI);
    } else {
      ctx.arc(c, c - 1.5, 2.2, 0.2 * Math.PI, 0.8 * Math.PI);
    }
    ctx.stroke();
  } else {
    // Paciente humano
    ctx.beginPath();
    ctx.arc(c, c - 6, 11.8, 0, Math.PI * 2);
    ctx.fillStyle = isSevere ? '#f7d7c4' : '#ffdfc4';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Cabello
    ctx.fillStyle = isSevere ? '#5d4037' : '#8d5524';
    ctx.beginPath();
    ctx.arc(c, c - 8.5, 11.8, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isSevere) {
      // Venda blanca en la frente
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(c - 10, c - 13, 20, 4.5);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(c - 10, c - 13, 20, 4.5);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(c - 1, c - 12.2, 2, 3);
      ctx.fillRect(c - 2, c - 11.2, 4, 1.2);

      // Ojos mareados (X)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.7;
      for (const ex of [-4.2, 4.2]) {
        ctx.beginPath();
        ctx.moveTo(c + ex - 2, c - 6);
        ctx.lineTo(c + ex + 2, c - 2.5);
        ctx.moveTo(c + ex + 2, c - 6);
        ctx.lineTo(c + ex - 2, c - 2.5);
        ctx.stroke();
      }
      // Gota de sudor azul
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(c + 9.5, c - 8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ojos preocupados
      for (const ex of [-4, 4]) {
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(c + ex, c - 4.5, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      // Curita / tirita en la mejilla
      ctx.fillStyle = '#f5b7b1';
      ctx.fillRect(c + 4, c - 2, 5.5, 2.5);
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(c + 4, c - 2, 5.5, 2.5);
    }

    // Boca preocupada
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c, c + 1, 2.5, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  }
}

/**
 * Dibuja los NPCs torpes: Becario (con gafas y portapapeles) y Visitante (con gorro y café).
 */
export function drawNpcCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  kind: 'becario' | 'visitante'
): void {
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(c, size - 7, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo
  roundRectPath(ctx, c - 13, c + 1, 26, 16, 7);
  ctx.fillStyle = kind === 'becario' ? '#27ae60' : '#5d6d7e';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Cabeza
  ctx.beginPath();
  ctx.arc(c, c - 6, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffdfc4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  if (kind === 'becario') {
    // Cabello despeinado
    ctx.fillStyle = '#6e4720';
    ctx.beginPath();
    ctx.arc(c, c - 9, 11.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gafas redondas grandes
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (const ex of [-4.2, 4.2]) {
      ctx.beginPath();
      ctx.arc(c + ex, c - 5, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(c + ex, c - 5, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
    }
    ctx.beginPath();
    ctx.moveTo(c - 0.9, c - 5);
    ctx.lineTo(c + 0.9, c - 5);
    ctx.stroke();

    // Portapapeles en mano derecha
    roundRectPath(ctx, c + 9, c + 1, 10, 13, 2);
    ctx.fillStyle = '#c87f3a';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(c + 11, c + 3, 6, 9);
  } else {
    // Gorro de visitante
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.arc(c, c - 9, 11.8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(c - 12, c - 11, 24, 3);

    // Ojos
    for (const ex of [-4, 4]) {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(c + ex, c - 4.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vaso de café caliente en mano derecha
    roundRectPath(ctx, c + 10, c + 2, 8, 10, 2);
    ctx.fillStyle = '#795548';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(c + 9.5, c + 1, 9, 2.5);
  }
}

/**
 * Dibuja la camilla detallada 2x1 (112x50).
 */
export function drawStretcherCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);

  // Ruedas en las 4 esquinas
  ctx.fillStyle = '#1c2833';
  for (const [wx, wy] of [
    [9, 5],
    [w - 9, 5],
    [9, h - 5],
    [w - 9, h - 5],
  ]) {
    ctx.beginPath();
    ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Marco metálico exterior
  roundRectPath(ctx, 4, 4, w - 8, h - 8, 8);
  ctx.fillStyle = '#7f8c8d';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Barandillas cromadas arriba y abajo
  ctx.fillStyle = '#d0d7de';
  ctx.fillRect(14, 5, w - 28, 3);
  ctx.fillRect(14, h - 8, w - 28, 3);

  // Colchón médico acolchado
  roundRectPath(ctx, 10, 9, w - 20, h - 18, 5);
  ctx.fillStyle = '#1abc9c';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#117864';
  ctx.stroke();

  // Almohada blanca mullida a la izquierda
  roundRectPath(ctx, 14, 13, 22, h - 26, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#bdc3c7';
  ctx.stroke();

  // Cruz roja en la manta
  const cx = w * 0.62;
  const cy = h / 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(cx - 2.5, cy - 6.5, 5, 13);
  ctx.fillRect(cx - 6.5, cy - 2.5, 13, 5);
}

/**
 * Dibuja iconos ilustrados con contorno tipo sticker (48x48) para todos los ítems.
 */
export function drawItemCanvas(ctx: CanvasRenderingContext2D, key: string, size: number): void {
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Halo claro sutil para que destaque sobre cualquier suelo oscuro o claro
  ctx.fillStyle = 'rgba(14, 23, 38, 0.55)';
  ctx.beginPath();
  ctx.arc(c, c + 2, c - 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.stroke();

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (key) {
    case 'item-gasas': {
      // Paquete de gasa blanca estéril con trama cruzada
      roundRectPath(ctx, c - 13, c - 13, 26, 26, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      ctx.strokeStyle = '#b0bec5';
      ctx.lineWidth = 1.4;
      for (const d of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(c - 10, c + d);
        ctx.lineTo(c + 10, c + d);
        ctx.moveTo(c + d, c - 10);
        ctx.lineTo(c + d, c + 10);
        ctx.stroke();
      }
      break;
    }
    case 'item-venda': {
      // Rollo de venda blanco con tira y cruz roja
      roundRectPath(ctx, c - 14, c - 9, 28, 18, 7);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Rollo lateral
      ctx.beginPath();
      ctx.ellipse(c - 9, c, 4.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e0e6ed';
      ctx.fill();
      ctx.stroke();

      // Cruz roja médica
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(c + 1, c - 6, 4.5, 12);
      ctx.fillRect(c - 2.75, c - 2.25, 12, 4.5);
      break;
    }
    case 'item-vial': {
      // Frasco de vidrio con líquido morado brillante y tapón
      roundRectPath(ctx, c - 6, c - 16, 12, 6, 2);
      ctx.fillStyle = '#eceff1';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      roundRectPath(ctx, c - 10, c - 10, 20, 24, 6);
      ctx.fillStyle = '#8e44ad';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Líquido interior más claro + brillo
      roundRectPath(ctx, c - 7, c - 3, 14, 14, 4);
      ctx.fillStyle = '#bb8fce';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(c - 6, c - 7, 3, 14);
      break;
    }
    case 'item-jeringa': {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(-Math.PI / 4);

      // Émbolo
      ctx.strokeStyle = '#eceff1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-17, 0);
      ctx.lineTo(-9, 0);
      ctx.moveTo(-17, -5);
      ctx.lineTo(-17, 5);
      ctx.stroke();

      // Cuerpo transparente con suero morado
      roundRectPath(ctx, -9, -6, 18, 12, 2);
      ctx.fillStyle = '#d2b4de';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Marcas de medida
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      for (const mx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(mx, -5);
        ctx.lineTo(mx, -1);
        ctx.stroke();
      }

      // Aguja metálica
      ctx.strokeStyle = '#eceff1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();

      ctx.restore();
      break;
    }
    case 'item-anestesia': {
      // Cilindro de gas azul con válvula dorada y manómetro
      roundRectPath(ctx, c - 4, c - 17, 8, 7, 2);
      ctx.fillStyle = '#f1c40f';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      roundRectPath(ctx, c - 9, c - 10, 18, 25, 7);
      ctx.fillStyle = '#3498db';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Banda blanca + manómetro
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(c - 8, c - 1, 16, 6);
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath();
      ctx.arc(c, c + 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'item-sabanas': {
      // Pila de sábanas dobladas turquesa y blanco
      const layers = [
        { y: c + 3, color: '#48c9b0' },
        { y: c - 4, color: '#ffffff' },
        { y: c - 11, color: '#a3e4d7' },
      ];
      for (const l of layers) {
        roundRectPath(ctx, c - 14, l.y, 28, 9, 3);
        ctx.fillStyle = l.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
      }
      break;
    }
    case 'item-mopa': {
      // Palo de madera diagonal
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(c - 12, c - 14);
      ctx.lineTo(c + 4, c + 5);
      ctx.stroke();
      ctx.strokeStyle = '#d38b47';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Cabezal azul esponjoso de mopa
      ctx.fillStyle = '#5dade2';
      ctx.beginPath();
      ctx.ellipse(c + 6, c + 9, 11, 6.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Flecos claros
      ctx.strokeStyle = '#d6eaf8';
      ctx.lineWidth = 1.6;
      for (const fx of [-2, 4, 10]) {
        ctx.beginPath();
        ctx.moveTo(c + fx, c + 7);
        ctx.lineTo(c + fx + 2, c + 13);
        ctx.stroke();
      }
      break;
    }
    case 'item-instrumental_sucio':
    case 'item-instrumental_mojado':
    case 'item-instrumental_limpio': {
      // Bandeja quirúrgica plateada con tijeras/bisturí
      roundRectPath(ctx, c - 15, c - 9, 30, 18, 5);
      ctx.fillStyle = '#cfd8dc';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Tijeras / bisturí cruzados
      ctx.strokeStyle = '#37474f';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(c - 9, c - 4);
      ctx.lineTo(c + 9, c + 4);
      ctx.moveTo(c - 9, c + 4);
      ctx.lineTo(c + 9, c - 4);
      ctx.stroke();

      if (key === 'item-instrumental_sucio') {
        ctx.fillStyle = '#c0392b';
        ctx.beginPath();
        ctx.arc(c - 6, c + 2, 4.5, 0, Math.PI * 2);
        ctx.arc(c + 6, c - 3, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (key === 'item-instrumental_mojado') {
        ctx.fillStyle = '#3498db';
        for (const [dx, dy] of [
          [-7, -7],
          [7, 6],
          [1, -8],
        ]) {
          ctx.beginPath();
          ctx.arc(c + dx, c + dy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Destellos dorados + check verde
        ctx.fillStyle = '#f1c40f';
        for (const [dx, dy] of [
          [-10, -10],
          [10, -9],
          [10, 9],
        ]) {
          ctx.beginPath();
          ctx.arc(c + dx, c + dy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'item-desfibrilador': {
      // Maletín rojo AED con asa y rayo amarillo
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(c - 5, c - 15, 10, 5);

      roundRectPath(ctx, c - 14, c - 10, 28, 22, 5);
      ctx.fillStyle = '#e74c3c';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Rayo amarillo
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.moveTo(c + 2, c - 7);
      ctx.lineTo(c - 6, c + 1);
      ctx.lineTo(c, c + 1);
      ctx.lineTo(c - 2, c + 9);
      ctx.lineTo(c + 6, c - 1);
      ctx.lineTo(c, c - 1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'item-residuo': {
      // Bolsa de basura atada con líneas verdes de mal olor
      ctx.fillStyle = '#566573';
      ctx.beginPath();
      ctx.arc(c, c + 4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      // Nudo superior
      ctx.fillStyle = '#7f8c8d';
      ctx.beginPath();
      ctx.moveTo(c - 6, c - 9);
      ctx.lineTo(c + 6, c - 9);
      ctx.lineTo(c + 3, c - 4);
      ctx.lineTo(c - 3, c - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Líneas verdes de olor
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 2;
      for (const ox of [-7, 7]) {
        ctx.beginPath();
        ctx.moveTo(c + ox, c - 10);
        ctx.quadraticCurveTo(c + ox - 2, c - 14, c + ox + 1, c - 17);
        ctx.stroke();
      }
      break;
    }
    default: {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(c, c, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Dibuja una estación completa 64x64 con mobiliario e ilustración top-down clara.
 */
export function drawStationCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  stationChar: string,
  bgHex: number,
  borderHex: number,
  options?: { innerBorder?: number; stripe?: boolean; variant?: string }
): void {
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Base de la baldosa con bisel
  roundRectPath(ctx, 2, 2, size - 4, size - 4, 7);
  ctx.fillStyle = hexToCss(bgHex);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = hexToCss(borderHex);
  ctx.stroke();

  if (options?.innerBorder) {
    roundRectPath(ctx, 5, 5, size - 10, size - 10, 5);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = hexToCss(options.innerBorder);
    ctx.stroke();
  }

  if (options?.stripe) {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, size - 10);
    ctx.lineTo(size - 10, 10);
    ctx.moveTo(22, size - 10);
    ctx.lineTo(size - 10, 22);
    ctx.stroke();
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (stationChar) {
    case 'B': {
      // Cama de hospital top-down: cabecera metálica, almohada blanca, sábana y manta
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(8, 6, size - 16, 5);
      roundRectPath(ctx, 11, 12, size - 22, 13, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();

      roundRectPath(ctx, 9, 26, size - 18, 30, 5);
      ctx.fillStyle = options?.variant === 'sucia' || options?.variant === 'muy_sucia' ? '#8d6e63' : '#48c9b0';
      ctx.fill();
      ctx.stroke();

      // Doblez de sábana
      ctx.fillStyle = '#e8f8f5';
      ctx.fillRect(10, 26, size - 20, 6);
      break;
    }
    case 'R': {
      // Mostrador de triaje con monitor ECG y portapapeles
      roundRectPath(ctx, 8, 12, 26, 20, 3);
      ctx.fillStyle = '#0e1726';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#90a4ae';
      ctx.stroke();
      // Línea de pulso verde
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(11, 22);
      ctx.lineTo(16, 22);
      ctx.lineTo(19, 16);
      ctx.lineTo(22, 27);
      ctx.lineTo(25, 22);
      ctx.lineTo(31, 22);
      ctx.stroke();

      // Portapapeles blanco
      roundRectPath(ctx, 38, 16, 16, 22, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.fillStyle = '#3498db';
      ctx.fillRect(41, 21, 10, 2.5);
      ctx.fillRect(41, 26, 8, 2.5);
      break;
    }
    case 'G': {
      // Caja dispensadora de gasas blancas
      roundRectPath(ctx, 12, 12, 40, 40, 6);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.strokeStyle = '#b0bec5';
      ctx.lineWidth = 1.5;
      for (const d of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(16, c + d);
        ctx.lineTo(48, c + d);
        ctx.moveTo(c + d, 16);
        ctx.lineTo(c + d, 48);
        ctx.stroke();
      }
      break;
    }
    case 'P': {
      // Estante de farmacia con 2 frascos de medicina
      for (const [fx, col] of [
        [22, '#bb8fce'],
        [42, '#5dade2'],
      ] as const) {
        ctx.fillStyle = '#eceff1';
        ctx.fillRect(fx - 4, 14, 8, 5);
        roundRectPath(ctx, fx - 7, 19, 14, 24, 4);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
      }
      break;
    }
    case 'K': {
      // Mesa de curación con botiquín y cruz roja
      roundRectPath(ctx, 11, 14, 42, 34, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(c - 4, c - 11, 8, 22);
      ctx.fillRect(c - 11, c - 4, 22, 8);
      break;
    }
    case 'J': {
      // Mesa de preparación con jeringa grande
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(-Math.PI / 4);
      roundRectPath(ctx, -14, -7, 24, 14, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.fillStyle = '#bb8fce';
      ctx.fillRect(-11, -4, 14, 8);
      ctx.strokeStyle = '#eceff1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'L': {
      // Lavabo de acero con agua azul y grifo cromado
      roundRectPath(ctx, 10, 14, 44, 38, 8);
      ctx.fillStyle = '#5dade2';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#eceff1';
      ctx.stroke();
      // Grifo
      roundRectPath(ctx, c - 4, 7, 8, 16, 3);
      ctx.fillStyle = '#cfd8dc';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Burbujas
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(22, 36, 3.5, 0, Math.PI * 2);
      ctx.arc(40, 30, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'A': {
      // Autoclave metálico con compuerta redonda y reloj de presión
      ctx.beginPath();
      ctx.arc(c, c + 2, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#b0bec5';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c, c + 2, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#263238';
      ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(size - 13, 13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'Q': {
      // Mesa quirúrgica con foco cenital brillante
      roundRectPath(ctx, 10, 14, 44, 36, 6);
      ctx.fillStyle = '#34495e';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#85c1e9';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c, c, 13, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(133, 193, 233, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(c, c, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      break;
    }
    case 'X': {
      // Pantalla de Rayos X con costillas verdes
      roundRectPath(ctx, 10, 9, 44, 46, 5);
      ctx.fillStyle = '#0b1320';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#5dade2';
      ctx.stroke();
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(c, 15);
      ctx.lineTo(c, 49);
      for (const ry of [22, 30, 38]) {
        ctx.moveTo(c - 12, ry);
        ctx.lineTo(c + 12, ry);
      }
      ctx.stroke();
      break;
    }
    case 'M': {
      // Armario de limpieza con mopa y cubo
      roundRectPath(ctx, 12, 10, 40, 44, 5);
      ctx.fillStyle = '#148f77';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Puertas + tiradores
      ctx.strokeStyle = '#a3e4d7';
      ctx.beginPath();
      ctx.moveTo(c, 12);
      ctx.lineTo(c, 52);
      ctx.stroke();
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(c - 5, c, 2.8, 0, Math.PI * 2);
      ctx.arc(c + 5, c, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'N': {
      // Carrito de anestesia con 2 tanques azules
      for (const tx of [23, 41]) {
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(tx - 3, 12, 6, 6);
        roundRectPath(ctx, tx - 7, 18, 14, 30, 5);
        ctx.fillStyle = '#5dade2';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
      }
      break;
    }
    case 'U': {
      // Cuadro eléctrico con rayo amarillo
      roundRectPath(ctx, 12, 10, 40, 44, 5);
      ctx.fillStyle = '#2c3e50';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#f1c40f';
      ctx.stroke();
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath();
      ctx.moveTo(c + 4, 15);
      ctx.lineTo(c - 9, c + 1);
      ctx.lineTo(c, c + 1);
      ctx.lineTo(c - 4, 49);
      ctx.lineTo(c + 9, c - 1);
      ctx.lineTo(c, c - 1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'F': {
      // Estación de desfibrilador (corazón blanco + rayo amarillo)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(c - 7, c - 4, 9, 0, Math.PI * 2);
      ctx.arc(c + 7, c - 4, 9, 0, Math.PI * 2);
      ctx.moveTo(c - 15.5, c - 1);
      ctx.lineTo(c + 15.5, c - 1);
      ctx.lineTo(c, c + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f39c12';
      ctx.beginPath();
      ctx.moveTo(c + 2, c - 8);
      ctx.lineTo(c - 5, c + 1);
      ctx.lineTo(c, c + 1);
      ctx.lineTo(c - 2, c + 9);
      ctx.lineTo(c + 5, c - 1);
      ctx.lineTo(c, c - 1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'H': {
      // Nevera médica con copo de nieve brillante
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(c, 14);
      ctx.lineTo(c, 50);
      ctx.moveTo(14, c);
      ctx.lineTo(50, c);
      ctx.moveTo(20, 20);
      ctx.lineTo(44, 44);
      ctx.moveTo(44, 20);
      ctx.lineTo(20, 44);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(size - 12, 18, 4, 28);
      break;
    }
    case 'Z': {
      // Contenedor de basura con tapa y franjas
      roundRectPath(ctx, 14, 12, 36, 7, 3);
      ctx.fillStyle = '#d0d7de';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      roundRectPath(ctx, 17, 21, 30, 31, 4);
      ctx.fillStyle = '#7f8c8d';
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#2c3e50';
      ctx.lineWidth = 2;
      for (const lx of [25, 32, 39]) {
        ctx.beginPath();
        ctx.moveTo(lx, 26);
        ctx.lineTo(lx, 46);
        ctx.stroke();
      }
      break;
    }
    case 'Y': {
      // Máquina de cápsulas locas (domo brillante con cápsulas de colores)
      ctx.beginPath();
      ctx.arc(c, 26, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f9fa';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      // Cápsulas dentro
      for (const [bx, by, col] of [
        [c - 6, 26, '#ff5a5f'],
        [c + 5, 24, '#f1c40f'],
        [c, 31, '#2ec4b6'],
      ] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      roundRectPath(ctx, 18, 41, 28, 12, 4);
      ctx.fillStyle = '#f1c40f';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'V': {
      // Tubo neumático con cápsula y flecha
      ctx.beginPath();
      ctx.arc(c, c, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#0e2a47';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#85c1e9';
      ctx.stroke();
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c - 9, c);
      ctx.lineTo(c + 9, c);
      ctx.moveTo(c + 3, c - 6);
      ctx.lineTo(c + 9, c);
      ctx.lineTo(c + 3, c + 6);
      ctx.stroke();
      break;
    }
    case 'S': {
      // Botón rojo gigante de pánico
      roundRectPath(ctx, 11, 11, 42, 42, 8);
      ctx.fillStyle = '#1c2833';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#f1c40f';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c, c, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3b30';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(c - 5, c - 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'C': {
      // Encimera limpia de acero / madera
      roundRectPath(ctx, 8, 8, size - 16, size - 16, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }
    case 'D': {
      // Puerta de entrada de urgencias con flecha verde
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(10, 10, 20, 44);
      ctx.fillRect(34, 10, 20, 44);
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath();
      ctx.moveTo(c, 46);
      ctx.lineTo(c - 10, 32);
      ctx.lineTo(c - 4, 32);
      ctx.lineTo(c - 4, 18);
      ctx.lineTo(c + 4, 18);
      ctx.lineTo(c + 4, 32);
      ctx.lineTo(c + 10, 32);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'E': {
      // Salida de altas con flecha brillante
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(c + 14, c);
      ctx.lineTo(c, c - 12);
      ctx.lineTo(c, c - 5);
      ctx.lineTo(c - 14, c - 5);
      ctx.lineTo(c - 14, c + 5);
      ctx.lineTo(c, c + 5);
      ctx.lineTo(c, c + 12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'T': {
      // Zona de estacionamiento de camilla (líneas punteadas)
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(10, 14, 44, 36);
      ctx.setLineDash([]);
      break;
    }
    case 'W': {
      const mode = options?.variant ?? 'crematorium';
      if (mode === 'airlock') {
        // Ventana / Esclusa al Espacio con estrellas y marco de peligro
        roundRectPath(ctx, 8, 8, size - 16, size - 16, 8);
        ctx.fillStyle = '#040714';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#00e5ff';
        ctx.stroke();
        // Estrellas en el espacio exterior
        ctx.fillStyle = '#ffffff';
        for (const [sx, sy, r] of [
          [18, 18, 1.8],
          [44, 22, 1.4],
          [26, 42, 1.5],
          [46, 44, 2.0],
          [34, 16, 1.2],
        ] as const) {
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        // Planeta pequeño
        ctx.fillStyle = '#9b59b6';
        ctx.beginPath();
        ctx.arc(c, c, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(c, c, 12, 3.5, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      } else if (mode === 'lava') {
        // Fosa de lava ardiente
        roundRectPath(ctx, 8, 8, size - 16, size - 16, 8);
        ctx.fillStyle = '#d84315';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffab00';
        ctx.stroke();
        ctx.fillStyle = '#ffeb3b';
        ctx.beginPath();
        ctx.arc(24, 26, 6, 0, Math.PI * 2);
        ctx.arc(40, 38, 7, 0, Math.PI * 2);
        ctx.arc(36, 22, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Crematorio / Horno incinerador con llamas
        roundRectPath(ctx, 9, 9, size - 18, size - 18, 6);
        ctx.fillStyle = '#1c2833';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = mode === 'activa' ? '#ffeb3b' : '#ff5722';
        ctx.stroke();
        // Llama exterior naranja
        ctx.fillStyle = '#ff5722';
        ctx.beginPath();
        ctx.moveTo(c, 15);
        ctx.quadraticCurveTo(46, 30, 40, 48);
        ctx.lineTo(24, 48);
        ctx.quadraticCurveTo(18, 30, c, 15);
        ctx.closePath();
        ctx.fill();
        // Llama interior amarilla
        ctx.fillStyle = '#ffeb3b';
        ctx.beginPath();
        ctx.moveTo(c, 24);
        ctx.quadraticCurveTo(38, 35, 35, 48);
        ctx.lineTo(29, 48);
        ctx.quadraticCurveTo(26, 35, c, 24);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    default:
      break;
  }
}

/**
 * Dibuja un cadáver cómico persistente (humano o alien) con ojos X_X y aureola dorada.
 */
export function drawCorpseCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  isAlien: boolean
): void {
  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Sombra plana en el suelo
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(c, c + 12, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cuerpo tumbado horizontal (sábana/bata grisácea)
  roundRectPath(ctx, c - 17, c - 1, 34, 15, 7);
  ctx.fillStyle = isAlien ? '#4a6b5b' : '#95a5a6';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Cabeza pálida a la izquierda
  ctx.beginPath();
  ctx.arc(c - 10, c + 3, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = isAlien ? '#82cc99' : '#d5d8dc';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Ojos X_X cómicos
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  for (const ex of [-13.2, -6.8]) {
    ctx.beginPath();
    ctx.moveTo(c + ex - 2, c + 0.5);
    ctx.lineTo(c + ex + 2, c + 4.5);
    ctx.moveTo(c + ex + 2, c + 0.5);
    ctx.lineTo(c + ex - 2, c + 4.5);
    ctx.stroke();
  }

  // Lengüita rosada cómica
  ctx.fillStyle = '#ff7675';
  ctx.beginPath();
  ctx.arc(c - 8.5, c + 8.5, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Aureola dorada flotando arriba
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(c - 10, c - 11, 7.5, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();
}
