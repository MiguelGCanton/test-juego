import { describe, expect, it } from 'vitest';
import { CorpseManager } from './Corpse';

describe('CorpseManager', () => {
  it('mantiene cadáveres persistentes, bloquea camas y permite apilar según capacidad', () => {
    const mgr = new CorpseManager();
    const c1 = mgr.spawn(100, 100, 'Fiebre alta', false, { col: 5, row: 2 });
    const c2 = mgr.spawn(110, 105, 'Fractura ósea', true, null);

    expect(mgr.getUncarriedCount()).toBe(2);
    expect(mgr.isBedBlockedByCorpse({ col: 5, row: 2 })).toBe(true);

    // Capacidad 1 solo permite recoger 1
    const p1 = mgr.pickUpNear('kbd1', 100, 100, 1);
    expect(p1?.corpse.id).toBe(c1.id);
    expect(p1?.freedBedCell).toEqual({ col: 5, row: 2 });
    expect(mgr.isBedBlockedByCorpse({ col: 5, row: 2 })).toBe(false);
    expect(mgr.pickUpNear('kbd1', 110, 105, 1)).toBeNull();

    // Con mejora de capacidad = 2 puede apilar el segundo
    const p2 = mgr.pickUpNear('kbd1', 110, 105, 2);
    expect(p2?.corpse.id).toBe(c2.id);
    expect(mgr.getCarriedCount('kbd1')).toBe(2);

    // Desechar vacía toda la pila de golpe
    const disposed = mgr.disposeCarried('kbd1');
    expect(disposed).toHaveLength(2);
    expect(mgr.getAll()).toHaveLength(0);
  });
});
