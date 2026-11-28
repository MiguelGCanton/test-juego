import { describe, expect, it, vi } from 'vitest';
import basePropertiesText from './application.properties?raw';
import { CONFIG, CONFIG_ERROR, loadConfig } from './AppConfig';
import { CONFIG_SCHEMA, type ConfigKey } from './configSchema';
import { parseProperties } from './properties';

describe('parseProperties', () => {
  it('parsea pares clave=valor ignorando comentarios y espacios', () => {
    const map = parseProperties(
      `
      # comentario
      ! otro comentario

      player.speed = 260
      debug.physics=true
      `,
      'test.properties',
    );
    expect(map.get('player.speed')?.value).toBe('260');
    expect(map.get('debug.physics')?.value).toBe('true');
  });

  it('lanza error en claves duplicadas con archivo y línea', () => {
    expect(() =>
      parseProperties('player.speed=240\nplayer.speed=300', 'dup.properties'),
    ).toThrow(/dup\.properties:2 .*player\.speed.*duplicada/);
  });

  it('lanza error en líneas sin separador =', () => {
    expect(() => parseProperties('linea_invalida', 'bad.properties')).toThrow(/bad\.properties:1/);
  });
});

describe('AppConfig / loadConfig', () => {
  it('el archivo real application.properties contiene exactamente las claves del esquema y carga sin error', () => {
    expect(CONFIG_ERROR).toBeNull();
    expect(CONFIG).toBeDefined();
    expect(Object.isFrozen(CONFIG)).toBe(true);

    const parsed = parseProperties(basePropertiesText, 'application.properties');
    const schemaKeys = Object.keys(CONFIG_SCHEMA).sort();
    const fileKeys = [...parsed.keys()].sort();
    expect(fileKeys).toEqual(schemaKeys);
  });

  it('respeta la prioridad base < profile < stored (solo feature.*) < query', () => {
    const cfg = loadConfig({
      base: basePropertiesText,
      profile: 'player.speed=260\nfeature.npcs.enabled=true\ndebug.allow-url-overrides=true',
      stored: { 'feature.npcs.enabled': false, 'player.speed': true as unknown as boolean },
      query: '?flags=npcs,-npcs.visitante&cfg.player.speed=310',
    });

    expect(cfg.player.speed).toBe(310);
    expect(cfg.raw['feature.npcs.enabled']).toBe(true);
    expect(cfg.raw['feature.npcs.visitante.enabled']).toBe(false);
  });

  it('ignora ?cfg.* cuando debug.allow-url-overrides=false pero aplica ?flags=', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const cfg = loadConfig({
      base: basePropertiesText,
      query: '?flags=npcs&cfg.player.speed=999',
    });
    expect(cfg.player.speed).toBe(240);
    expect(cfg.raw['feature.npcs.enabled']).toBe(true);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('falla rápido con claves desconocidas, tipos inválidos, fuera de rango o faltantes en base', () => {
    expect(() =>
      loadConfig({ base: basePropertiesText + '\nclave.inventada=1', baseFileName: 'application.properties' }),
    ).toThrow(/clave\.inventada.*desconocida/);

    expect(() =>
      loadConfig({ base: basePropertiesText.replace('player.speed=240', 'player.speed=rapido') }),
    ).toThrow(/player\.speed.*número válido/);

    expect(() =>
      loadConfig({ base: basePropertiesText.replace('input.gamepad.deadzone=0.25', 'input.gamepad.deadzone=2') }),
    ).toThrow(/mayor que máximo/);

    const withoutOne = basePropertiesText
      .split('\n')
      .filter((l) => !l.startsWith('player.speed='))
      .join('\n');
    expect(() => loadConfig({ base: withoutOne })).toThrow(/player\.speed.*falta en el archivo base/);
  });

  it('congela objetos anidados y arrays numéricos', () => {
    const cfg = loadConfig({ base: basePropertiesText });
    expect(Object.isFrozen(cfg.npc.becario.partialProgress)).toBe(true);
    expect(cfg.npc.becario.partialProgress).toEqual([0.4, 0.7]);
    expect(Object.keys(cfg.raw).length).toBe((Object.keys(CONFIG_SCHEMA) as ConfigKey[]).length);
  });
});
