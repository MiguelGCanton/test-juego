import { describe, expect, it } from 'vitest';
import { MapPhaseDirector } from './MapPhaseDirector';

const phase = {
  id: 'open',
  atSec: 5,
  warnSec: 2,
  message: 'Abriendo',
  changes: [{ col: 2, row: 1, to: '.' }],
} as const;

describe('MapPhaseDirector', () => {
  it('emite una advertencia y una aplicación en momentos separados', () => {
    const director = new MapPhaseDirector([phase]);
    expect(director.update(3).map((event) => event.type)).toEqual(['warning']);
    expect(director.update(2).map((event) => event.type)).toEqual(['apply']);
    expect(director.update(5)).toEqual([]);
  });

  it('pausa el reloj y permite reintentar una transición aplazada', () => {
    const director = new MapPhaseDirector([phase]);
    director.setPaused(true);
    expect(director.update(10)).toEqual([]);
    director.setPaused(false);
    expect(director.update(5).map((event) => event.type)).toEqual(['warning', 'apply']);

    const retry = new MapPhaseDirector([phase]);
    expect(retry.update(5, () => false).map((event) => event.type)).toEqual(['warning', 'deferred']);
    expect(retry.update(0.25, () => true).map((event) => event.type)).toEqual(['apply']);
  });
});
