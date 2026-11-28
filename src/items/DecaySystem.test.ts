import { describe, expect, it, vi } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { DecaySystem, type DecaySlot } from './DecaySystem';
import { Item } from './Item';

const decayCfg = loadConfig({ base: basePropertiesText }).decay;

function makeSlot(kind: DecaySlot['containerKind'], initial: Item | null): DecaySlot {
  let item = initial;
  return {
    containerKind: kind,
    getItem: () => item,
    setItem: (next) => {
      item = next;
    },
  };
}

describe('DecaySystem', () => {
  it('deteriora ítems en encimera/manos, los pausa en nevera y emite eventos', () => {
    const onStage = vi.fn();
    const onSpoiled = vi.fn();
    const sys = new DecaySystem(decayCfg, 2, {
      onStageChanged: onStage,
      onSpoiled,
    });

    const counterSlot = makeSlot('counter', new Item('jeringa'));
    const fridgeSlot = makeSlot('fridge', new Item('jeringa'));
    const rawSlot = makeSlot('hands', new Item('gasas'));

    // 20 s -> pasa a pasándose (42.8%)
    sys.tick(20, [counterSlot, fridgeSlot, rawSlot]);
    expect(onStage).toHaveBeenCalledWith(expect.anything(), 'pasandose');
    expect(fridgeSlot.getItem()?.freshness?.ratio).toBe(1);
    expect(rawSlot.getItem()?.freshness).toBeUndefined();

    // 20 s más -> se estropea a residuo
    sys.tick(20, [counterSlot, fridgeSlot, rawSlot]);
    expect(onSpoiled).toHaveBeenCalledTimes(1);
    expect(counterSlot.getItem()?.type).toBe('residuo');
    expect(fridgeSlot.getItem()?.type).toBe('jeringa');
  });
});
