import { describe, it, expect } from 'vitest';
import { validateLevel } from './LevelLoader';
import { LEVEL_1 } from './nivel1';
import { LEVEL_2 } from './nivel2';
import { LEVEL_3 } from './nivel3';
import { LEVEL_4 } from './nivel4';
import { LEVEL_5 } from './nivel5';
import { LEVEL_6 } from './nivel6';
import { LEVEL_9 } from './nivel9';
import { LEVELS, getLevelById } from './types';

describe('Level definitions (Nivel 1 y Nivel 2)', () => {
  it('Nivel 1 es válido según las reglas del juego', () => {
    const res = validateLevel(LEVEL_1);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 2 es válido según las reglas del juego', () => {
    const res = validateLevel(LEVEL_2);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 3 es válido con sus transiciones acumuladas', () => {
    const res = validateLevel(LEVEL_3);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 4 es válido', () => {
    const res = validateLevel(LEVEL_4);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 5 es válido', () => {
    const res = validateLevel(LEVEL_5);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 6 (Pasillo Exprés) es válido', () => {
    const res = validateLevel(LEVEL_6);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('Nivel 9 (3 salas, 60x10) es válido con sus fases acumuladas', () => {
    const res = validateLevel(LEVEL_9);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it('LEVELS contiene los niveles registrados y getLevelById funciona', () => {
    expect(LEVELS.length).toBe(7);
    expect(getLevelById('nivel-1')).toBe(LEVEL_1);
    expect(getLevelById('nivel-2')).toBe(LEVEL_2);
    expect(getLevelById('nivel-3')).toBe(LEVEL_3);
    expect(getLevelById('nivel-4')).toBe(LEVEL_4);
    expect(getLevelById('nivel-5')).toBe(LEVEL_5);
    expect(getLevelById('nivel-6')).toBe(LEVEL_6);
    expect(getLevelById('nivel-9')).toBe(LEVEL_9);
  });
});
