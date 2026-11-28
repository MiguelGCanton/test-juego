import { describe, expect, it } from 'vitest';
import basePropertiesText from '../config/application.properties?raw';
import { loadConfig } from '../config/AppConfig';
import { createFreshness, getStage, spoiledInto, tickFreshness } from './Freshness';

const decayCfg = loadConfig({ base: basePropertiesText }).decay;

describe('Freshness', () => {
  it('solo crea frescura para ítems preparados y aplica escalado 1P', () => {
    expect(createFreshness('gasas', decayCfg, 2)).toBeUndefined();
    expect(createFreshness('vial', decayCfg, 2)).toBeUndefined();
    expect(createFreshness('sabanas', decayCfg, 2)).toBeUndefined();

    const venda2P = createFreshness('venda', decayCfg, 2)!;
    const venda1P = createFreshness('venda', decayCfg, 1)!;
    expect(venda2P.maxSec).toBe(45);
    expect(venda1P.maxSec).toBeCloseTo(45 * 1.25);
  });

  it('avanza etapas fresco → pasandose → critico → estropeado y respeta multiplicador 0', () => {
    let f = createFreshness('jeringa', decayCfg, 2)!;
    expect(getStage(f, decayCfg)).toBe('fresco');

    // Nevera (x0) no deteriora
    f = tickFreshness(f, 20, 0);
    expect(f.ratio).toBe(1);

    // 50% restante -> pasándose
    f = tickFreshness(f, 17.5, 1);
    expect(getStage(f, decayCfg)).toBe('pasandose');

    // 20% restante -> crítico
    f = tickFreshness(f, 10.5, 1);
    expect(getStage(f, decayCfg)).toBe('critico');

    // 0% -> estropeado
    f = tickFreshness(f, 10, 1);
    expect(getStage(f, decayCfg)).toBe('estropeado');
  });

  it('spoiledInto convierte venda/jeringa en residuo e instrumental_limpio en sucio', () => {
    expect(spoiledInto('venda')).toBe('residuo');
    expect(spoiledInto('jeringa')).toBe('residuo');
    expect(spoiledInto('instrumental_limpio')).toBe('instrumental_sucio');
    expect(spoiledInto('gasas')).toBeNull();
  });
});
