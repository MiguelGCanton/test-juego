import type { NpcConfig } from '../../config/npcs';
import { Item } from '../../items/Item';
import type { GridPos } from '../../levels/LevelLoader';
import type { Bed } from '../../world/Bed';
import type { Counter } from '../../world/Counter';
import type { NpcActionCandidate } from '../NpcBrain';

export interface VisitanteWorld {
  getSpillCandidateCells(): readonly GridPos[];
  getOwnSpillCount(): number;
  getCleanUnassignedBeds(): readonly Bed[];
  getTamperableCounters(): readonly Counter[];
  spawnSpillAt(cell: GridPos): void;
}

export interface VisitanteActionSession {
  kind: 'derramar_cafe' | 'sentarse_en_cama' | 'toquetear';
  elapsedSec: number;
  durationSec: number;
  cell: GridPos;
  bed?: Bed;
  counter?: Counter;
}

export function getVisitanteCandidates(world: VisitanteWorld, cfg: NpcConfig): NpcActionCandidate[] {
  const candidates: NpcActionCandidate[] = [];

  if (world.getOwnSpillCount() < cfg.visitante.maxSpills) {
    for (const cell of world.getSpillCandidateCells()) {
      candidates.push({
        action: 'derramar_cafe',
        weight: cfg.visitante.weight.derramarCafe,
        targetCell: cell,
        icon: '☕',
      });
    }
  }

  for (const bed of world.getCleanUnassignedBeds()) {
    candidates.push({
      action: 'sentarse_en_cama',
      weight: cfg.visitante.weight.sentarseEnCama,
      targetCell: bed.cell,
      icon: '🛏',
    });
  }

  for (const counter of world.getTamperableCounters()) {
    candidates.push({
      action: 'toquetear',
      weight: cfg.visitante.weight.toquetear,
      targetCell: counter.cell,
      icon: '✋',
    });
  }

  return candidates;
}

export function startVisitanteAction(
  candidate: NpcActionCandidate,
  world: VisitanteWorld,
  cfg: NpcConfig,
): VisitanteActionSession | null {
  if (candidate.action === 'derramar_cafe') {
    if (world.getOwnSpillCount() >= cfg.visitante.maxSpills) return null;
    return {
      kind: 'derramar_cafe',
      elapsedSec: 0,
      durationSec: 0.4,
      cell: candidate.targetCell,
    };
  }

  if (candidate.action === 'sentarse_en_cama') {
    const bed = world
      .getCleanUnassignedBeds()
      .find((b) => b.cell.col === candidate.targetCell.col && b.cell.row === candidate.targetCell.row);
    if (!bed || !bed.isClean) return null;
    return {
      kind: 'sentarse_en_cama',
      elapsedSec: 0,
      durationSec: cfg.visitante.sitSec,
      cell: candidate.targetCell,
      bed,
    };
  }

  if (candidate.action === 'toquetear') {
    const counter = world
      .getTamperableCounters()
      .find((c) => c.cell.col === candidate.targetCell.col && c.cell.row === candidate.targetCell.row);
    if (!counter || !counter.storedItem) return null;
    return {
      kind: 'toquetear',
      elapsedSec: 0,
      durationSec: 0.5,
      cell: candidate.targetCell,
      counter,
    };
  }

  return null;
}

/**
 * Avanza la sesión del visitante. Si `decayItemsEnabled` es true (Fase 10),
 * `venda`/`jeringa` toqueteados pasan a `residuo` en lugar de desaparecer.
 */
export function tickVisitanteAction(
  session: VisitanteActionSession,
  dt: number,
  world: VisitanteWorld,
  decayItemsEnabled = false,
): { done: boolean; progress: number; cancelled: boolean } {
  if (session.kind === 'sentarse_en_cama' && session.bed) {
    if (!session.bed.isClean) {
      return { done: false, progress: 0, cancelled: true };
    }
  }

  session.elapsedSec += Math.max(0, dt);
  const progress = Math.min(1, session.elapsedSec / Math.max(0.01, session.durationSec));
  if (session.elapsedSec < session.durationSec) {
    return { done: false, progress, cancelled: false };
  }

  if (session.kind === 'derramar_cafe') {
    world.spawnSpillAt(session.cell);
  } else if (session.kind === 'sentarse_en_cama' && session.bed) {
    session.bed.state = 'sucia';
    session.bed.cleaningTimer.reset();
  } else if (session.kind === 'toquetear' && session.counter?.storedItem) {
    const item = session.counter.storedItem;
    if (item.type === 'instrumental_limpio') {
      session.counter.storedItem = new Item('instrumental_sucio');
    } else if (item.type === 'venda' || item.type === 'jeringa') {
      if (decayItemsEnabled) {
        session.counter.storedItem = new Item('residuo');
      } else {
        session.counter.takeItem();
      }
    }
  }

  return { done: true, progress: 1, cancelled: false };
}
