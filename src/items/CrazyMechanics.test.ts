import { describe, expect, it, vi } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { MutatorDirector } from '../events/MutatorDirector';
import { PowerUpState } from '../players/PowerUpState';
import { PowerUpDispenser } from '../world/PowerUpDispenser';
import { Item } from './Item';
import { ThrownItem, type ThrowCollisionQuery } from './ThrownItem';

const crazyCfg = loadConfig({ base: basePropertiesText }).crazy;

function makeQuery(overrides: Partial<ThrowCollisionQuery> = {}): ThrowCollisionQuery {
  return {
    isWallAt: () => false,
    isVoidAt: () => false,
    findCatchablePlayerAt: () => null,
    findEmptyCounterAt: () => null,
    hitVisitanteAt: () => false,
    ...overrides,
  };
}

describe('ThrownItem', () => {
  it('permite pase atrapado al vuelo y aterrizar en encimera vacía', () => {
    const t1 = new ThrownItem(new Item('venda'), 'p1', 100, 100, 1, 0, crazyCfg.throw);
    expect(t1.step(0.1, makeQuery({ findCatchablePlayerAt: () => 'p2' }))).toEqual({
      status: 'caught',
      playerId: 'p2',
    });

    const t2 = new ThrownItem(new Item('jeringa'), 'p1', 100, 100, 1, 0, crazyCfg.throw);
    expect(t2.step(0.1, makeQuery({ findEmptyCounterAt: () => '5,3' }))).toEqual({
      status: 'placed',
      counterKey: '5,3',
    });

    // Pesado recorre solo 2 celdas y se pierde si termina en foso
    const heavy = new ThrownItem(new Item('desfibrilador'), 'p1', 100, 100, 1, 0, crazyCfg.throw);
    expect(heavy.step(1.0, makeQuery({ isVoidAt: () => true }))).toEqual({ status: 'lost' });
  });
});

describe('PowerUpState y PowerUpDispenser', () => {
  it('aplica multiplicadores de turbo, magnet, fast_hands y consumo único de swap', () => {
    const ps = new PowerUpState(crazyCfg.powerup);
    ps.activate('turbo');
    expect(ps.getSpeedMultiplier()).toBe(1.6);
    expect(ps.isDashCooldownIgnored()).toBe(true);
    ps.tick(crazyCfg.powerup.turbo.durationSec);
    expect(ps.active).toBeNull();

    ps.activate('magnet');
    expect(ps.getReachCells()).toBe(2);
    ps.activate('fast_hands');
    expect(ps.getProcessMultiplier()).toBe(2);

    ps.activate('swap');
    expect(ps.consumeSwap()).toBe(true);
    expect(ps.consumeSwap()).toBe(false);
  });

  it('PowerUpDispenser entrega cápsula y recarga tras cooldown', () => {
    const onPick = vi.fn();
    const disp = new PowerUpDispenser({ col: 18, row: 2 }, true, 18, onPick, () => 0);
    expect(disp.getVisualState().variant).toBe('listo');
    const ok = disp.onGrab({ player: { slot: { deviceId: 'p1' } } as never, cell: disp.cell });
    expect(ok).toBe(true);
    expect(onPick).toHaveBeenCalledWith('p1', 'turbo');
    disp.tick(18);
    expect(disp.readyPowerUp).toBe('turbo');
  });
});

describe('MutatorDirector', () => {
  it('dispara mutador tras intervalo y vuelve a null tras durationSec', () => {
    const dir = new MutatorDirector(crazyCfg.mutator, () => 0); // wax_floor, interval 45s
    const r1 = dir.update(45);
    expect(r1.started).toBe('wax_floor');
    expect(dir.active).toBe('wax_floor');

    const r2 = dir.update(crazyCfg.mutator.durationSec);
    expect(r2.ended).toBe('wax_floor');
    expect(dir.active).toBeNull();
  });
});
