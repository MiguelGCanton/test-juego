import type Phaser from 'phaser';
import { getNpcConfig, type NpcConfig } from '../config/npcs';
import { findPath, isWalkable } from '../core/GridPathfinder';
import { worldToCell, type GridPos } from '../levels/LevelLoader';
import type { NpcKind, NpcSpec } from '../levels/types';
import type { Player } from '../players/Player';
import type { Bed } from '../world/Bed';
import type { Counter } from '../world/Counter';
import type { Interactable } from '../world/Interactable';
import { ProcessStation } from '../world/ProcessStation';
import type { NpcActionCandidate, NpcWorldQuery } from './NpcBrain';
import { NpcView } from './NpcView';
import { getBecarioCandidates, type BecarioWorld } from './actions/becario';
import { getVisitanteCandidates, type VisitanteWorld } from './actions/visitante';

export interface NpcDirectorHost {
  scene: Phaser.Scene;
  getMapGrid(): readonly (readonly string[])[];
  getDoors(): readonly GridPos[];
  getExits(): readonly GridPos[];
  getBeds(): readonly Bed[];
  getCounters(): readonly Counter[];
  getProcessStations(): readonly ProcessStation[];
  getInteractables(): ReadonlyMap<string, Interactable>;
  isCellWalkableForSpill(cell: GridPos): boolean;
  spawnSpillAt(cell: GridPos, ownerTag?: string): void;
  getOwnSpillCount(ownerTag: string): number;
  isBlackoutActive(): boolean;
  onSuperviseBonus(points: number): void;
}

interface PendingNpcSpawn {
  spec: NpcSpec;
  spawnAtSec: number;
}

/**
 * Coordina la aparición, ciclo de vida e interacción de los NPCs torpes en GameScene.
 * Solo se instancia si `resolveLevelFeatures().npcs.length > 0`.
 */
export class NpcDirector {
  private readonly host: NpcDirectorHost;
  private readonly cfg: NpcConfig;
  private readonly pending: PendingNpcSpawn[] = [];
  private readonly active: NpcView[] = [];
  private elapsedSec = 0;
  private nextSeed = 101;

  constructor(host: NpcDirectorHost, specs: readonly NpcSpec[], cfg: NpcConfig = getNpcConfig()) {
    this.host = host;
    this.cfg = cfg;
    for (const spec of specs) {
      this.pending.push({ spec, spawnAtSec: spec.enterAtSec });
    }
  }

  public getActiveViews(): readonly NpcView[] {
    return this.active;
  }

  public findNpcInCell(cell: GridPos): NpcView | undefined {
    return this.active.find((v) => {
      const c = v.getCurrentCell();
      return c.col === cell.col && c.row === cell.row;
    });
  }

  public handleUseHold(npcView: NpcView, player: Player, dt: number, players: readonly Player[]): void {
    npcView.handleUseHold(player, dt, this.buildWorldQuery(players));
  }

  public recomputePaths(players: readonly Player[]): void {
    const query = this.buildWorldQuery(players);
    for (const view of this.active) {
      view.brain.recomputePath(view.getCurrentCell(), query);
    }
  }

  public update(
    dt: number,
    players: readonly Player[],
    stretcherSprite: Phaser.GameObjects.Container | Phaser.GameObjects.Image | null,
  ): void {
    this.elapsedSec += dt;

    for (let i = this.pending.length - 1; i >= 0; i--) {
      const entry = this.pending[i]!;
      if (this.elapsedSec >= entry.spawnAtSec) {
        this.pending.splice(i, 1);
        this.spawnNpc(entry.spec);
      }
    }

    const query = this.buildWorldQuery(players);
    const becarioWorld = this.buildBecarioWorld();

    for (let i = this.active.length - 1; i >= 0; i--) {
      const view = this.active[i]!;
      const visitanteWorld = this.buildVisitanteWorld(view.brain.kind);
      view.update(dt, query, becarioWorld, visitanteWorld, players, stretcherSprite);
      if (view.isGone()) {
        view.destroy();
        this.active.splice(i, 1);
      }
    }
  }

  private spawnNpc(spec: NpcSpec): void {
    const doors = this.host.getDoors();
    const spawnCell = doors[0] ?? { col: 1, row: 4 };
    const view = new NpcView(
      this.host.scene,
      spec,
      spawnCell,
      this.cfg,
      {
        onSupervised: (pts) => this.host.onSuperviseBonus(pts),
        onEscorted: () => {
          this.pending.push({
            spec,
            spawnAtSec: this.elapsedSec + this.cfg.escortBanSec,
          });
        },
      },
      this.nextSeed++,
    );
    this.active.push(view);
  }

  private buildBecarioWorld(): BecarioWorld {
    return {
      getFreeProcessStations: () => this.host.getProcessStations().filter((s) => !s.hasItem() && !s.isDisabled),
      getDirtyBeds: () => this.host.getBeds().filter((b) => b.isDirty),
      getLoadedCounters: () => this.host.getCounters().filter((c) => c.type === 'C' && c.hasItem()),
      getEmptyCounters: () => this.host.getCounters().filter((c) => c.type === 'C' && !c.hasItem()),
    };
  }

  private buildVisitanteWorld(kind: NpcKind): VisitanteWorld {
    const ownerTag = `npc-${kind}`;
    return {
      getSpillCandidateCells: () => {
        const grid = this.host.getMapGrid();
        const cells: GridPos[] = [];
        for (let r = 1; r < grid.length - 1; r++) {
          for (let c = 1; c < (grid[r]?.length ?? 0) - 1; c++) {
            const cell = { col: c, row: r };
            if (this.host.isCellWalkableForSpill(cell)) cells.push(cell);
          }
        }
        return cells.slice(0, 12);
      },
      getOwnSpillCount: () => this.host.getOwnSpillCount(ownerTag),
      getCleanUnassignedBeds: () => this.host.getBeds().filter((b) => b.isClean),
      getTamperableCounters: () =>
        this.host
          .getCounters()
          .filter(
            (c) =>
              c.type === 'C' &&
              c.storedItem &&
              (c.storedItem.type === 'instrumental_limpio' ||
                c.storedItem.type === 'venda' ||
                c.storedItem.type === 'jeringa'),
          ),
      spawnSpillAt: (cell) => this.host.spawnSpillAt(cell, ownerTag),
    };
  }

  private buildWorldQuery(players: readonly Player[]): NpcWorldQuery {
    const becarioWorld = this.buildBecarioWorld();
    const visitanteWorld = this.buildVisitanteWorld('visitante');
    const grid = this.host.getMapGrid();

    return {
      getCandidates: (kind): readonly NpcActionCandidate[] =>
        kind === 'becario'
          ? getBecarioCandidates(becarioWorld, this.cfg)
          : getVisitanteCandidates(visitanteWorld, this.cfg),
      isTargetBusy: (cand) => {
        // Si un jugador está justo delante del objetivo o encima, se considera ocupado
        for (const p of players) {
          const pc = worldToCell(p.x, p.y);
          const dist = Math.abs(pc.col - cand.targetCell.col) + Math.abs(pc.row - cand.targetCell.row);
          if (dist === 0) return true;
        }
        if (cand.action === 'sentarse_en_cama') {
          const bed = this.host
            .getBeds()
            .find((b) => b.cell.col === cand.targetCell.col && b.cell.row === cand.targetCell.row);
          return !bed || !bed.isClean;
        }
        return false;
      },
      isBlackout: () => this.host.isBlackoutActive(),
      pathTo: (from, goal) => {
        const strGrid = grid.map((r) => r.join(''));
        if (isWalkable(strGrid, goal)) {
          return findPath(strGrid, from, goal);
        }
        // Si el objetivo es una estación sólida, buscar celda transitable adyacente
        const adj = [
          { col: goal.col, row: goal.row - 1 },
          { col: goal.col, row: goal.row + 1 },
          { col: goal.col - 1, row: goal.row },
          { col: goal.col + 1, row: goal.row },
        ].filter((c) => isWalkable(strGrid, c));
        for (const a of adj) {
          const path = findPath(strGrid, from, a);
          if (path.length > 0 || (from.col === a.col && from.row === a.row)) return path;
        }
        return [];
      },
      getExitCell: () => this.host.getExits()[0] ?? null,
    };
  }

  public destroy(): void {
    for (const v of this.active) v.destroy();
    this.active.length = 0;
  }
}
