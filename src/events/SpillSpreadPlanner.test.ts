import { describe, expect, it } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { SpillSpreadPlanner } from './SpillSpreadPlanner';

const decayCfg = loadConfig({ base: basePropertiesText }).decay;

describe('SpillSpreadPlanner', () => {
  it('crece y se extiende en orden fijo N/E/S/O hasta maxCellsPerSource', () => {
    const planner = new SpillSpreadPlanner(decayCfg);
    planner.registerSource({ col: 5, row: 5 });

    // Antes de 25 s: escala intermedia, sin extensión
    const t1 = planner.tick(12.5, () => true);
    expect(t1.newSpills).toHaveLength(0);
    expect(t1.scales.get('5,5')).toBeCloseTo(0.8);

    // A los 25 s: extiende al Norte (5,4)
    const t2 = planner.tick(12.5, () => true);
    expect(t2.newSpills).toEqual([{ cell: { col: 5, row: 4 }, sourceKey: '5,5' }]);
    expect(planner.isDerived({ col: 5, row: 4 })).toBe(true);

    // Otros 25 s: extiende al Este (6,5)
    const t3 = planner.tick(25, () => true);
    expect(t3.newSpills).toEqual([{ cell: { col: 6, row: 5 }, sourceKey: '5,5' }]);

    // Tope de 3 celdas alcanzado: no se extiende más
    const t4 = planner.tick(25, () => true);
    expect(t4.newSpills).toHaveLength(0);
  });

  it('fregar el foco original no limpia los derivados', () => {
    const planner = new SpillSpreadPlanner(decayCfg);
    planner.registerSource({ col: 3, row: 3 });
    planner.tick(25, () => true);
    expect(planner.isDerived({ col: 3, row: 2 })).toBe(true);

    planner.removeSpill({ col: 3, row: 3 });
    expect(planner.isDerived({ col: 3, row: 2 })).toBe(true);
  });
});
