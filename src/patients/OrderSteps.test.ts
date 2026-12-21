import { describe, expect, it } from 'vitest';
import { getOrderSteps } from './OrderSteps';
import { Patient } from './Patient';

describe('OrderSteps', () => {
  it('herida progresa R → G→K → B', () => {
    const p = new Patient('herida');
    expect(getOrderSteps(p).map((s) => s.status)).toEqual(['current', 'pending', 'pending']);
    p.triage({ col: 1, row: 1 });
    expect(getOrderSteps(p).map((s) => s.status)).toEqual(['done', 'current', 'pending']);
    p.putInBed();
    expect(getOrderSteps(p).map((s) => s.status)).toEqual(['done', 'done', 'current']);
    p.discharge();
    expect(getOrderSteps(p).map((s) => s.status)).toEqual(['done', 'done', 'done']);
  });

  it('fractura muestra T → X → B → G→K→B', () => {
    const p = new Patient('fractura');
    expect(getOrderSteps(p).map((s) => s.label)).toEqual(['T', 'X', 'B', 'G→K→B']);
    p.loadOntoStretcher();
    expect(getOrderSteps(p)[1]!.status).toBe('current');
    p.completeXRay();
    expect(getOrderSteps(p)[2]!.status).toBe('current');
  });

  it('cirugia muestra T → N+A→Q → E', () => {
    const p = new Patient('cirugia');
    expect(getOrderSteps(p).map((s) => s.label)).toEqual(['T', 'N+A→Q', 'E']);
    p.loadOntoStretcher();
    expect(getOrderSteps(p)[1]!.status).toBe('current');
  });
});
