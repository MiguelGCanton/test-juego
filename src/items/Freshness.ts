import type { DecayConfig } from '../config/decay';
import type { ItemType } from './ItemType';

export type FreshnessStage = 'fresco' | 'pasandose' | 'critico' | 'estropeado';

export interface FreshnessState {
  remainingSec: number;
  maxSec: number;
  ratio: number;
}

export function isPerishable(type: ItemType): boolean {
  return type === 'venda' || type === 'jeringa' || type === 'instrumental_limpio';
}

export function createFreshness(
  type: ItemType,
  cfg: DecayConfig,
  playerCount = 2,
): FreshnessState | undefined {
  let baseSec = 0;
  if (type === 'venda') baseSec = cfg.lifetimeSec.venda;
  else if (type === 'jeringa') baseSec = cfg.lifetimeSec.jeringa;
  else if (type === 'instrumental_limpio') baseSec = cfg.lifetimeSec.instrumentalLimpio;
  else return undefined;

  const factor = playerCount <= 1 ? cfg.scaling.soloLifetimeFactor : 1;
  const maxSec = baseSec * factor;
  return { remainingSec: maxSec, maxSec, ratio: 1 };
}

export function tickFreshness(
  state: FreshnessState,
  dtSec: number,
  multiplier: number,
): FreshnessState {
  if (multiplier <= 0 || dtSec <= 0 || state.remainingSec <= 0) return state;
  const remainingSec = Math.max(0, state.remainingSec - dtSec * multiplier);
  const ratio = state.maxSec > 0 ? remainingSec / state.maxSec : 0;
  return { remainingSec, maxSec: state.maxSec, ratio };
}

export function getStage(state: FreshnessState, cfg: DecayConfig): FreshnessStage {
  if (state.remainingSec <= 0 || state.ratio <= 0) return 'estropeado';
  if (state.ratio >= cfg.stage.pasandose) return 'fresco';
  if (state.ratio >= cfg.stage.critico) return 'pasandose';
  return 'critico';
}

export function spoiledInto(type: ItemType): ItemType | null {
  if (type === 'venda' || type === 'jeringa') return 'residuo';
  if (type === 'instrumental_limpio') return 'instrumental_sucio';
  return null;
}
