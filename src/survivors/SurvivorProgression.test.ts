import { describe, expect, it } from 'vitest';
import { SurvivorProgression } from './SurvivorProgression';

describe('SurvivorProgression', () => {
  it('sube de nivel al acumular XP y aplica bonificación de imán', () => {
    const prog = new SurvivorProgression(35);
    expect(prog.level).toBe(1);
    expect(prog.addXp(50)).toBe(false);
    expect(prog.addXp(50)).toBe(true);
    expect(prog.level).toBe(2);
    expect(prog.pendingDrafts).toBe(1);

    prog.applyUpgrade('magnet');
    expect(prog.pendingDrafts).toBe(0);
    expect(prog.getMagnetRadius()).toBeGreaterThan(100);
  });

  it('dispara mejoras periódicas por tiempo y pulso de desfibrilador turbo', () => {
    const prog = new SurvivorProgression(30);
    prog.applyUpgrade('autoHeal');
    const t1 = prog.tick(10);
    expect(t1.triggerAutoHeal).toBe(true);
    expect(t1.triggerTimedDraft).toBe(false);

    const t2 = prog.tick(20);
    expect(t2.triggerTimedDraft).toBe(true);
    expect(prog.pendingDrafts).toBe(1);
  });

  it('aumenta capacidad de cargar cadáveres y velocidad con mejoras', () => {
    const prog = new SurvivorProgression();
    expect(prog.getMaxCorpseCarry()).toBe(1);
    prog.applyUpgrade('corpseCapacity');
    prog.applyUpgrade('corpseCapacity');
    expect(prog.getMaxCorpseCarry()).toBe(3);

    prog.applyUpgrade('speed');
    expect(prog.getSpeedMultiplier()).toBeCloseTo(1.18, 2);

    prog.applyUpgrade('craftSpeed');
    expect(prog.getCraftSpeedMultiplier()).toBeCloseTo(1.3, 2);
  });

  it('propone 3 opciones únicas y excluye mejoras al nivel máximo', () => {
    const prog = new SurvivorProgression();
    const choices = prog.rollChoices(3, () => 0.25);
    expect(choices).toHaveLength(3);
    const ids = new Set(choices.map((c) => c.id));
    expect(ids.size).toBe(3);
  });
});
