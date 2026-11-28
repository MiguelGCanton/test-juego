import { describe, expect, it } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { Item } from '../items/Item';
import { Bed } from '../world/Bed';
import { Counter } from '../world/Counter';
import { ProcessStation } from '../world/ProcessStation';
import {
  completeBecarioBySupervision,
  startBecarioAction,
  tickBecarioAction,
  type BecarioWorld,
} from './actions/becario';
import {
  getVisitanteCandidates,
  startVisitanteAction,
  tickVisitanteAction,
  type VisitanteWorld,
} from './actions/visitante';
import { createSeededRng } from './NpcBrain';

const cfg = loadConfig({ base: basePropertiesText }).npc;

describe('Acciones del Becario', () => {
  it('procesar_a_medias deja la estación en pausa entre 40% y 70%, y supervisar la completa al 100%', () => {
    const station = new ProcessStation({ col: 4, row: 3 }, 'K');
    const world: BecarioWorld = {
      getFreeProcessStations: () => [station],
      getDirtyBeds: () => [],
      getLoadedCounters: () => [],
      getEmptyCounters: () => [],
    };
    const session = startBecarioAction(
      { action: 'procesar_a_medias', weight: 4, targetCell: station.cell, icon: '🔧' },
      world,
      cfg,
      createSeededRng(7),
    )!;
    expect(session).not.toBeNull();
    expect(session.targetProgress).toBeGreaterThanOrEqual(0.4);
    expect(session.targetProgress).toBeLessThanOrEqual(0.7);

    const res = tickBecarioAction(session, 5);
    expect(res.done).toBe(true);
    expect(station.getVisualState().activity).toBe('paused');
    expect(station.storedItem?.type).toBe('gasas');

    expect(completeBecarioBySupervision(session)).toBe(true);
    expect(station.storedItem?.type).toBe('venda');
  });

  it('limpiar_a_medias limpia la cama hasta el 50%', () => {
    const bed = new Bed({ col: 1, row: 1 });
    bed.state = 'sucia';
    const world: BecarioWorld = {
      getFreeProcessStations: () => [],
      getDirtyBeds: () => [bed],
      getLoadedCounters: () => [],
      getEmptyCounters: () => [],
    };
    const session = startBecarioAction(
      { action: 'limpiar_a_medias', weight: 3, targetCell: bed.cell, icon: '🛏' },
      world,
      cfg,
      createSeededRng(1),
    )!;
    const res = tickBecarioAction(session, 5);
    expect(res.done).toBe(true);
    expect(bed.isDirty).toBe(true);
    expect(bed.cleaningTimer.progress).toBeCloseTo(0.5);
  });

  it('reordenar mueve un ítem de una encimera a otra libre', () => {
    const c1 = new Counter({ col: 2, row: 3 });
    const c2 = new Counter({ col: 4, row: 3 });
    c1.placeItem(new Item('gasas'));
    const world: BecarioWorld = {
      getFreeProcessStations: () => [],
      getDirtyBeds: () => [],
      getLoadedCounters: () => [c1],
      getEmptyCounters: () => [c2],
    };
    const session = startBecarioAction(
      { action: 'reordenar', weight: 2, targetCell: c1.cell, icon: '✋' },
      world,
      cfg,
      createSeededRng(1),
    );
    expect(session).not.toBeNull();
    expect(c1.hasItem()).toBe(false);
    expect(c2.storedItem?.type).toBe('gasas');
  });
});

describe('Acciones del Visitante', () => {
  it('derramar_cafe respeta el límite de maxSpills', () => {
    let spills = 0;
    const world: VisitanteWorld = {
      getSpillCandidateCells: () => [{ col: 5, row: 5 }],
      getOwnSpillCount: () => spills,
      getCleanUnassignedBeds: () => [],
      getTamperableCounters: () => [],
      spawnSpillAt: () => {
        spills += 1;
      },
    };
    expect(getVisitanteCandidates(world, cfg)).toHaveLength(1);
    const s = startVisitanteAction(
      { action: 'derramar_cafe', weight: 4, targetCell: { col: 5, row: 5 }, icon: '☕' },
      world,
      cfg,
    )!;
    tickVisitanteAction(s, 1, world);
    expect(spills).toBe(1);
    spills = cfg.visitante.maxSpills;
    expect(getVisitanteCandidates(world, cfg)).toHaveLength(0);
  });

  it('sentarse_en_cama ensucia tras sitSec y toquetear degrada instrumental_limpio', () => {
    const bed = new Bed({ col: 1, row: 1 });
    const counter = new Counter({ col: 3, row: 3 });
    counter.placeItem(new Item('instrumental_limpio'));
    const world: VisitanteWorld = {
      getSpillCandidateCells: () => [],
      getOwnSpillCount: () => 0,
      getCleanUnassignedBeds: () => [bed],
      getTamperableCounters: () => [counter],
      spawnSpillAt: () => {},
    };

    const sit = startVisitanteAction(
      { action: 'sentarse_en_cama', weight: 3, targetCell: bed.cell, icon: '🛏' },
      world,
      cfg,
    )!;
    tickVisitanteAction(sit, cfg.visitante.sitSec, world);
    expect(bed.isDirty).toBe(true);

    const tamper = startVisitanteAction(
      { action: 'toquetear', weight: 3, targetCell: counter.cell, icon: '✋' },
      world,
      cfg,
    )!;
    tickVisitanteAction(tamper, 1, world);
    expect(counter.storedItem?.type).toBe('instrumental_sucio');
  });
});
