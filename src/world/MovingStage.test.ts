import { describe, expect, it } from 'vitest';
import { HUD_HEIGHT, TILE_SIZE } from '../config/constants';
import { AutoGateDirector } from './AutoGateDirector';
import { getConveyorVelocity } from './ConveyorBelt';
import { MovingPlatform } from './MovingPlatform';

describe('ConveyorBelt', () => {
  it('devuelve el vector de empuje según dirección y se desactiva con bandera off', () => {
    expect(getConveyorVelocity('>', 90, true)).toEqual({ dx: 90, dy: 0 });
    expect(getConveyorVelocity('^', 90, true)).toEqual({ dx: 0, dy: -90 });
    expect(getConveyorVelocity('.', 90, true)).toEqual({ dx: 0, dy: 0 });
    expect(getConveyorVelocity('>', 90, false)).toEqual({ dx: 0, dy: 0 });
  });
});

describe('MovingPlatform', () => {
  it('espera en parada, se desliza hacia la siguiente y rebota en modo pingpong', () => {
    const plat = new MovingPlatform({
      id: 'p1',
      origin: { col: 1, row: 5 },
      size: { w: 2, h: 1 },
      stops: [
        { col: 1, row: 5 },
        { col: 3, row: 5 },
      ],
      speedPxPerSec: 64,
      pauseAtStopSec: 1,
      mode: 'pingpong',
    });

    // En pausa inicial: delta 0
    expect(plat.update(0.5)).toEqual({ dx: 0, dy: 0 });
    expect(plat.update(0.5)).toEqual({ dx: 0, dy: 0 });

    // Avanza 1 s = 64 px (1 celda)
    const d1 = plat.update(1);
    expect(d1.dx).toBeCloseTo(64);
    expect(plat.containsWorldPoint(2 * TILE_SIZE + 10, HUD_HEIGHT + 5 * TILE_SIZE + 10)).toBe(true);

    // Llega a (3,5)
    const d2 = plat.update(1);
    expect(d2.dx).toBeCloseTo(64);
    expect(plat.getCurrentTopLeftCell()).toEqual({ col: 3, row: 5 });

    // Pausa y regresa
    plat.update(1);
    const back = plat.update(1);
    expect(back.dx).toBeCloseTo(-64);
  });
});

describe('AutoGateDirector', () => {
  it('emite aviso antes de cerrar y aplaza si canCloseGate es false', () => {
    const dir = new AutoGateDirector([
      { id: 'g1', cells: [{ col: 10, row: 2 }], openSec: 5, closedSec: 3, warnSec: 2, startOpen: true },
    ]);

    const s1 = dir.update(3.5);
    expect(s1[0]!.isOpen).toBe(true);
    expect(s1[0]!.isWarning).toBe(true);

    // Aplazado porque la camilla está encima
    const s2 = dir.update(2, () => false);
    expect(s2[0]!.isOpen).toBe(true);
    expect(s2[0]!.justClosed).toBe(false);

    // Libre: cierra de inmediato
    const s3 = dir.update(0.1, () => true);
    expect(s3[0]!.isOpen).toBe(false);
    expect(s3[0]!.justClosed).toBe(true);

    // Reabre tras closedSec
    const s4 = dir.update(3.1);
    expect(s4[0]!.isOpen).toBe(true);
    expect(s4[0]!.justOpened).toBe(true);
  });
});
