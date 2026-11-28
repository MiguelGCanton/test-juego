import type { NpcConfig } from '../../config/npcs';
import { Item } from '../../items/Item';
import type { Bed } from '../../world/Bed';
import type { Counter } from '../../world/Counter';
import type { ProcessStation } from '../../world/ProcessStation';
import type { NpcActionCandidate } from '../NpcBrain';

export interface BecarioWorld {
  getFreeProcessStations(): readonly ProcessStation[];
  getDirtyBeds(): readonly Bed[];
  getLoadedCounters(): readonly Counter[];
  getEmptyCounters(): readonly Counter[];
}

export interface BecarioActionSession {
  kind: 'procesar_a_medias' | 'limpiar_a_medias' | 'reordenar';
  targetProgress: number;
  station?: ProcessStation;
  bed?: Bed;
  fromCounter?: Counter;
  toCounter?: Counter;
  carriedItem: Item | null;
}

export function getBecarioCandidates(world: BecarioWorld, cfg: NpcConfig): NpcActionCandidate[] {
  const candidates: NpcActionCandidate[] = [];

  for (const st of world.getFreeProcessStations()) {
    if (!st.hasItem() && !st.isDisabled && (st.type === 'K' || st.type === 'J')) {
      candidates.push({
        action: 'procesar_a_medias',
        weight: cfg.becario.weight.procesarAMedias,
        targetCell: st.cell,
        icon: '🔧',
      });
    }
  }

  for (const bed of world.getDirtyBeds()) {
    candidates.push({
      action: 'limpiar_a_medias',
      weight: cfg.becario.weight.limpiarAMedias,
      targetCell: bed.cell,
      icon: '🛏',
    });
  }

  const loaded = world.getLoadedCounters();
  const empty = world.getEmptyCounters();
  if (loaded.length > 0 && empty.length > 0) {
    for (const c of loaded) {
      candidates.push({
        action: 'reordenar',
        weight: cfg.becario.weight.reordenar,
        targetCell: c.cell,
        icon: '✋',
      });
    }
  }

  return candidates;
}

export function startBecarioAction(
  candidate: NpcActionCandidate,
  world: BecarioWorld,
  cfg: NpcConfig,
  rng: () => number,
): BecarioActionSession | null {
  if (candidate.action === 'procesar_a_medias') {
    const station = world
      .getFreeProcessStations()
      .find((s) => s.cell.col === candidate.targetCell.col && s.cell.row === candidate.targetCell.row);
    if (!station || station.hasItem() || station.isDisabled) return null;
    const item = new Item(station.config.input);
    station.placeItem(item);
    const [minP, maxP] = cfg.becario.partialProgress;
    const targetProgress = minP + rng() * Math.max(0, maxP - minP);
    return { kind: 'procesar_a_medias', targetProgress, station, carriedItem: null };
  }

  if (candidate.action === 'limpiar_a_medias') {
    const bed = world
      .getDirtyBeds()
      .find((b) => b.cell.col === candidate.targetCell.col && b.cell.row === candidate.targetCell.row);
    if (!bed || !bed.isDirty) return null;
    return {
      kind: 'limpiar_a_medias',
      targetProgress: cfg.becario.cleanTarget,
      bed,
      carriedItem: new Item('sabanas'),
    };
  }

  if (candidate.action === 'reordenar') {
    const fromCounter = world
      .getLoadedCounters()
      .find((c) => c.cell.col === candidate.targetCell.col && c.cell.row === candidate.targetCell.row);
    const empty = world.getEmptyCounters();
    if (!fromCounter || !fromCounter.hasItem() || empty.length === 0) return null;
    const toCounter = empty[Math.floor(rng() * empty.length)]!;
    const item = fromCounter.takeItem();
    if (!item) return null;
    toCounter.placeItem(item);
    return {
      kind: 'reordenar',
      targetProgress: 1,
      fromCounter,
      toCounter,
      carriedItem: null,
    };
  }

  return null;
}

/**
 * Avanza la sesión del becario. Devuelve `true` cuando termina su parte (dejando la estación en pausa).
 */
export function tickBecarioAction(session: BecarioActionSession, dt: number): { done: boolean; progress: number } {
  if (session.kind === 'procesar_a_medias' && session.station) {
    const done = session.station.workByNpc(dt, session.targetProgress);
    const progress = session.station.timer.progress;
    if (done) {
      session.station.pauseByNpc();
    }
    return { done, progress };
  }

  if (session.kind === 'limpiar_a_medias' && session.bed) {
    const done = session.bed.cleanByNpc(dt, session.targetProgress);
    const progress = session.bed.cleaningTimer.progress;
    if (done) {
      session.bed.pauseCleanByNpc();
    }
    return { done, progress };
  }

  return { done: true, progress: 1 };
}

/**
 * Supervisar al becario: completa su tarea al 100 % y devuelve `true` si se completó una tarea.
 */
export function completeBecarioBySupervision(session: BecarioActionSession): boolean {
  if (session.kind === 'procesar_a_medias' && session.station) {
    session.station.workByNpc(session.station.timer.durationSec, 1);
    return true;
  }
  if (session.kind === 'limpiar_a_medias' && session.bed) {
    session.bed.cleanByNpc(session.bed.cleaningTimer.durationSec, 1);
    session.carriedItem = null;
    return true;
  }
  return false;
}
