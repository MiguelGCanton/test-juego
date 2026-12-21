import { describe, expect, it, vi } from 'vitest';
import { ComboTracker } from '../core/ComboTracker';
import { EndlessDirector } from '../core/EndlessDirector';
import { WindDirector } from '../events/WindDirector';
import { Item } from '../items/Item';
import { PanicButton } from './PanicButton';
import { PneumaticTube } from './PneumaticTube';
import { TeleporterSystem } from './TeleporterSystem';

describe('Fase 13: TeleporterSystem y ComboTracker', () => {
  it('TeleporterSystem teletransporta bidireccionalmente y aplica cooldown por entidad', () => {
    const sys = new TeleporterSystem(
      [{ a: { col: 1, row: 2 }, b: { col: 18, row: 2 }, color: 0x00e5ff }],
      1.5,
    );
    expect(sys.tryTeleport('p1', { col: 1, row: 2 })).toEqual({ col: 18, row: 2 });
    // Cooldown evita bucle infinito
    expect(sys.tryTeleport('p1', { col: 18, row: 2 })).toBeNull();
    sys.tick(1.6);
    expect(sys.tryTeleport('p1', { col: 18, row: 2 })).toEqual({ col: 1, row: 2 });
  });

  it('ComboTracker sube escalones dentro de ventana y reinicia al expirar', () => {
    const combo = new ComboTracker(18, [1.0, 1.25, 1.5, 2.0]);
    expect(combo.registerDischarge()).toBe(1.0);
    expect(combo.registerDischarge()).toBe(1.25);
    expect(combo.registerDischarge()).toBe(1.5);
    expect(combo.multiplier).toBe(2.0);
    combo.tick(18);
    expect(combo.multiplier).toBe(1.0);
  });
});

describe('Fase 14: EndlessDirector, PneumaticTube, PanicButton y WindDirector', () => {
  it('EndlessDirector reduce vidas y acelera ritmo cada rampSec', () => {
    const end = new EndlessDirector(3, 45, 0.5);
    expect(end.getIntervalFactor()).toBe(1);
    end.tick(90);
    expect(end.getIntervalFactor()).toBeCloseTo(0.8);
    expect(end.loseLife()).toBe(false);
    expect(end.loseLife()).toBe(false);
    expect(end.loseLife()).toBe(true);
  });

  it('PneumaticTube envía ítems y rechaza desfibrilador', () => {
    const sent = vi.fn();
    const tube = new PneumaticTube({ col: 16, row: 1 }, { col: 21, row: 3 }, sent);
    let carried: Item | null = new Item('venda');
    const player = {
      hasItem: () => carried !== null,
      get carriedItem() {
        return carried;
      },
      drop: () => {
        const c = carried;
        carried = null;
        return c;
      },
    } as never;
    expect(tube.onGrab({ player, cell: tube.cell })).toBe(true);
    expect(sent).toHaveBeenCalledTimes(1);

    carried = new Item('desfibrilador');
    expect(tube.onGrab({ player, cell: tube.cell })).toBe(false);
  });

  it('PanicButton congela tras 0.3 s y entra en cooldown', () => {
    const onTrig = vi.fn();
    const btn = new PanicButton({ col: 12, row: 3 }, 8, 35, onTrig);
    btn.onUseHold({} as never, 0.35);
    expect(onTrig).toHaveBeenCalledTimes(1);
    expect(btn.activeFreezeSec).toBe(8);
    expect(btn.canInteract({} as never)).toBe(false);
    btn.tick(35);
    expect(btn.canInteract({} as never)).toBe(true);
  });

  it('WindDirector avisa, sopla e invierte cintas al terminar', () => {
    const wind = new WindDirector({ intervalSec: 30, durationSec: 6, warnSec: 2, force: 75 }, () => 0);
    wind.update(28.5);
    expect(wind.isWarning).toBe(true);
    const s = wind.update(1.5);
    expect(s.gustStarted).toBe(true);
    expect(wind.getForceVector()).toEqual({ fx: 75, fy: 0 });
    const e = wind.update(6);
    expect(e.gustEnded).toBe(true);
    expect(wind.reversedConveyors).toBe(true);
  });
});
