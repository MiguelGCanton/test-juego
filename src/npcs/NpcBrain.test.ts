import { describe, expect, it } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { createSeededRng, NpcBrain, type NpcActionCandidate, type NpcWorldQuery } from './NpcBrain';

const cfg = loadConfig({ base: basePropertiesText }).npc;

function makeWorld(overrides: Partial<NpcWorldQuery> = {}): NpcWorldQuery {
  const defaultCand: NpcActionCandidate = {
    action: 'derramar_cafe',
    weight: 4,
    targetCell: { col: 5, row: 5 },
    icon: '☕',
  };
  return {
    getCandidates: () => [defaultCand],
    isTargetBusy: () => false,
    isBlackout: () => false,
    pathTo: (_from, goal) => [goal],
    getExitCell: () => ({ col: 18, row: 8 }),
    ...overrides,
  };
}

describe('NpcBrain', () => {
  it('transiciona choosing → warning (1.5s) → walking → acting', () => {
    const brain = new NpcBrain(
      { kind: 'visitante', enterAtSec: 0, actionEverySec: [5, 5] },
      cfg,
      createSeededRng(1),
    );
    const world = makeWorld();
    brain.start();

    brain.update(0.1, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('warning');
    expect(brain.getIntent().icon).toBe('☕');

    brain.update(1.5, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('walking');

    brain.consumePathStep();
    brain.update(0.1, { col: 5, row: 5 }, world);
    expect(brain.getState()).toBe('acting');

    brain.finishAction();
    expect(brain.getState()).toBe('choosing');
  });

  it('cancela si el objetivo pasa a ocupado durante el aviso o caminata', () => {
    let busy = false;
    const brain = new NpcBrain(
      { kind: 'becario', enterAtSec: 0, actionEverySec: [5, 5] },
      cfg,
      createSeededRng(2),
    );
    const world = makeWorld({ isTargetBusy: () => busy });
    brain.start();
    brain.update(0.1, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('warning');

    busy = true;
    brain.update(0.2, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('choosing');
  });

  it('se queda quieto durante un apagón sin avanzar aviso ni atasco', () => {
    const brain = new NpcBrain(
      { kind: 'visitante', enterAtSec: 0, actionEverySec: [5, 5] },
      cfg,
      createSeededRng(3),
    );
    const world = makeWorld({ isBlackout: () => true });
    brain.start();
    brain.update(10, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('choosing');
  });

  it('tras dos atascos consecutivos sale hacia E', () => {
    const brain = new NpcBrain(
      { kind: 'visitante', enterAtSec: 0, actionEverySec: [5, 5] },
      cfg,
      createSeededRng(4),
    );
    const world = makeWorld();
    brain.start();

    // Primer atasco: choosing -> warning -> walking -> stuck -> choosing
    brain.update(0.1, { col: 1, row: 1 }, world);
    brain.update(1.5, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('walking');
    brain.update(5.1, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('choosing');

    // Segundo atasco -> exiting
    brain.update(0.1, { col: 1, row: 1 }, world);
    brain.update(1.5, { col: 1, row: 1 }, world);
    brain.update(5.1, { col: 1, row: 1 }, world);
    expect(brain.getState()).toBe('exiting');
  });
});
