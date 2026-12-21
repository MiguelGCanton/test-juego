import { describe, expect, it } from 'vitest';
import { Item } from '../items/Item';
import { Bed } from '../world/Bed';
import { ProcessStation } from '../world/ProcessStation';
import { TrashBin } from '../world/TrashBin';
import { getInteractHint } from './InteractHint';

describe('getInteractHint', () => {
  it('devuelve instrucciones claras según estación e ítem del jugador', () => {
    const k = new ProcessStation({ col: 4, row: 3 }, 'K');
    expect(getInteractHint(k, { carriedItem: null })).toContain('Gasas [G]');
    k.placeItem(new Item('gasas'));
    expect(getInteractHint(k, { carriedItem: null })).toContain('mantén USAR');

    const bed = new Bed({ col: 1, row: 1 });
    bed.state = 'sucia';
    expect(getInteractHint(bed, { carriedItem: null })).toContain('Sábanas');
    expect(getInteractHint(bed, { carriedItem: new Item('sabanas') })).toContain('limpiar');
    expect(getInteractHint(bed, { carriedItem: new Item('residuo') })).toContain('caducado');

    const z = new TrashBin({ col: 5, row: 6 });
    expect(getInteractHint(z, { carriedItem: new Item('desfibrilador') })).toContain('No puedes tirar');
  });
});
