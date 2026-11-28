import { describe, expect, it } from 'vitest';
import { Item } from '../items/Item';
import type { Player } from '../players/Player';
import { Bed } from './Bed';
import { Fridge } from './Fridge';
import { TrashBin } from './TrashBin';

function makePlayer(item: Item | null = null): Player {
  let carried: Item | null = item;
  return {
    get carriedItem() {
      return carried;
    },
    hasItem: () => carried !== null,
    drop: () => {
      const c = carried;
      carried = null;
      return c;
    },
    pickUp: (it: Item) => {
      if (carried) return false;
      carried = it;
      return true;
    },
  } as unknown as Player;
}

describe('Fridge, TrashBin y rechazo de residuo', () => {
  it('Fridge almacena 1 ítem y muestra variante escarcha cuando isFrostEnabled', () => {
    const fridge = new Fridge({ col: 5, row: 3 }, true);
    const p = makePlayer(new Item('venda'));
    expect(fridge.onGrab({ player: p, cell: fridge.cell })).toBe(true);
    expect(fridge.getVisualState().variant).toBe('escarcha');

    const offFridge = new Fridge({ col: 5, row: 3 }, false);
    offFridge.placeItem(new Item('venda'));
    expect(offFridge.getVisualState().variant).toBe('base');
  });

  it('TrashBin destruye ítems y rechaza desfibrilador', () => {
    const bin = new TrashBin({ col: 5, row: 6 });
    const pRes = makePlayer(new Item('residuo'));
    expect(bin.onGrab({ player: pRes, cell: bin.cell })).toBe(true);
    expect(pRes.hasItem()).toBe(false);
    expect(bin.getVisualState().variant).toBe('abierto');
    bin.tick(0.35);
    expect(bin.getVisualState().variant).toBe('base');

    const pDefib = makePlayer(new Item('desfibrilador'));
    expect(bin.canInteract({ player: pDefib, cell: bin.cell })).toBe(false);
    expect(bin.onGrab({ player: pDefib, cell: bin.cell })).toBe(false);
    expect(pDefib.hasItem()).toBe(true);
  });

  it('Bed rechaza residuo en canInteract y onGrab', () => {
    const bed = new Bed({ col: 1, row: 1 });
    const p = makePlayer(new Item('residuo'));
    expect(bed.canInteract({ player: p, cell: bed.cell })).toBe(false);
    expect(bed.onGrab({ player: p, cell: bed.cell })).toBe(false);
  });
});
