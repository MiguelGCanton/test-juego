import type { NpcConfig } from '../config/npcs';
import type { GridPos } from '../levels/LevelLoader';
import type { NpcKind, NpcSpec } from '../levels/types';

export type NpcState =
  | 'entering'
  | 'choosing'
  | 'warning'
  | 'walking'
  | 'acting'
  | 'stumbling'
  | 'escorted'
  | 'exiting'
  | 'gone';

export type NpcActionType =
  | 'procesar_a_medias'
  | 'limpiar_a_medias'
  | 'reordenar'
  | 'derramar_cafe'
  | 'sentarse_en_cama'
  | 'toquetear';

export interface NpcActionCandidate {
  action: NpcActionType;
  weight: number;
  targetCell: GridPos;
  icon: string;
}

export interface NpcWorldQuery {
  getCandidates(kind: NpcKind): readonly NpcActionCandidate[];
  isTargetBusy(candidate: NpcActionCandidate): boolean;
  isBlackout(): boolean;
  pathTo(from: GridPos, goal: GridPos): readonly GridPos[];
  getExitCell(): GridPos | null;
}

export interface NpcIntent {
  state: NpcState;
  action: NpcActionType | null;
  targetCell: GridPos | null;
  icon: string | null;
  warnProgress: number;
  actionProgress: number;
}

export function createSeededRng(seed = 1337): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * FSM pura para NPCs torpes (MEC-08), sin dependencias de Phaser.
 */
export class NpcBrain {
  readonly kind: NpcKind;
  private readonly spec: NpcSpec;
  private readonly cfg: NpcConfig;
  private readonly rng: () => number;

  private state: NpcState = 'entering';
  private currentCandidate: NpcActionCandidate | null = null;
  private path: GridPos[] = [];
  private stateTimer = 0;
  private waitBeforeChooseSec = 0;
  private stuckTimer = 0;
  private consecutiveStucks = 0;
  private lastCellKey = '';
  private actionProgress = 0;

  constructor(spec: NpcSpec, cfg: NpcConfig, rng: () => number = createSeededRng()) {
    this.spec = spec;
    this.kind = spec.kind;
    this.cfg = cfg;
    this.rng = rng;
  }

  getState(): NpcState {
    return this.state;
  }

  getPath(): readonly GridPos[] {
    return this.path;
  }

  getCurrentCandidate(): NpcActionCandidate | null {
    return this.currentCandidate;
  }

  setActionProgress(progress: number): void {
    this.actionProgress = Math.max(0, Math.min(1, progress));
  }

  getIntent(): NpcIntent {
    const warnProgress =
      this.state === 'warning' && this.cfg.warnSec > 0
        ? Math.min(1, this.stateTimer / this.cfg.warnSec)
        : 0;
    return {
      state: this.state,
      action: this.currentCandidate?.action ?? null,
      targetCell: this.currentCandidate?.targetCell ?? null,
      icon: this.currentCandidate?.icon ?? null,
      warnProgress,
      actionProgress: this.actionProgress,
    };
  }

  start(): void {
    this.state = 'choosing';
    this.waitBeforeChooseSec = 0;
  }

  /** Cancela la acción actual por un dash y hace tropezar al NPC. */
  interruptByDash(): void {
    if (this.state === 'gone' || this.state === 'escorted' || this.state === 'exiting') return;
    this.currentCandidate = null;
    this.path = [];
    this.actionProgress = 0;
    this.state = 'stumbling';
    this.stateTimer = 0;
  }

  /** Inicia la escolta hacia la salida (acompañar al visitante). */
  escortToExit(currentCell: GridPos, world: NpcWorldQuery): void {
    this.currentCandidate = null;
    this.actionProgress = 0;
    const exit = world.getExitCell();
    this.path = exit ? [...world.pathTo(currentCell, exit)] : [];
    this.state = 'escorted';
    this.stateTimer = 0;
  }

  /** Completa la acción actual y programa la siguiente tras el intervalo del nivel. */
  finishAction(): void {
    this.currentCandidate = null;
    this.path = [];
    this.actionProgress = 0;
    this.consecutiveStucks = 0;
    const [minS, maxS] = this.spec.actionEverySec;
    this.waitBeforeChooseSec = minS + this.rng() * Math.max(0, maxS - minS);
    this.state = 'choosing';
    this.stateTimer = 0;
  }

  /** Cancela la acción en curso y vuelve a elegir enseguida. */
  cancelAction(): void {
    this.currentCandidate = null;
    this.path = [];
    this.actionProgress = 0;
    this.waitBeforeChooseSec = 0;
    this.state = 'choosing';
    this.stateTimer = 0;
  }

  /** Actualiza la FSM un paso `dt` (en segundos). */
  update(dt: number, currentCell: GridPos, world: NpcWorldQuery): void {
    if (this.state === 'gone' || this.state === 'entering') return;

    // Durante un apagón el NPC se queda quieto sin avanzar temporizadores de acción/atasco
    if (world.isBlackout()) return;

    if (this.state === 'stumbling') {
      this.stateTimer += dt;
      if (this.stateTimer >= this.cfg.stumbleSec) {
        this.cancelAction();
      }
      return;
    }

    if (this.state === 'choosing') {
      if (this.waitBeforeChooseSec > 0) {
        this.waitBeforeChooseSec -= dt;
        return;
      }
      const candidates = world
        .getCandidates(this.kind)
        .filter((c) => c.weight > 0 && !world.isTargetBusy(c));
      if (candidates.length === 0) {
        this.waitBeforeChooseSec = this.cfg.idleRetrySec;
        return;
      }
      const picked = this.pickWeighted(candidates);
      this.currentCandidate = picked;
      this.state = 'warning';
      this.stateTimer = 0;
      this.actionProgress = 0;
      return;
    }

    if (this.state === 'warning') {
      if (!this.currentCandidate || world.isTargetBusy(this.currentCandidate)) {
        this.cancelAction();
        return;
      }
      this.stateTimer += dt;
      if (this.stateTimer >= this.cfg.warnSec) {
        const path = world.pathTo(currentCell, this.currentCandidate.targetCell);
        if (
          path.length === 0 &&
          (currentCell.col !== this.currentCandidate.targetCell.col ||
            currentCell.row !== this.currentCandidate.targetCell.row)
        ) {
          this.handleStuck(currentCell, world);
          return;
        }
        this.path = [...path];
        this.state = 'walking';
        this.stateTimer = 0;
        this.stuckTimer = 0;
        this.lastCellKey = `${currentCell.col},${currentCell.row}`;
      }
      return;
    }

    if (this.state === 'walking') {
      if (!this.currentCandidate || world.isTargetBusy(this.currentCandidate)) {
        this.cancelAction();
        return;
      }
      if (this.path.length === 0) {
        this.state = 'acting';
        this.stateTimer = 0;
        this.stuckTimer = 0;
        this.consecutiveStucks = 0;
        return;
      }
      const key = `${currentCell.col},${currentCell.row}`;
      if (key === this.lastCellKey) {
        this.stuckTimer += dt;
        if (this.stuckTimer >= this.cfg.stuckTimeoutSec) {
          this.handleStuck(currentCell, world);
        }
      } else {
        this.lastCellKey = key;
        this.stuckTimer = 0;
      }
      return;
    }

    if (this.state === 'acting') {
      if (!this.currentCandidate || world.isTargetBusy(this.currentCandidate)) {
        this.cancelAction();
        return;
      }
      this.stateTimer += dt;
      return;
    }

    if (this.state === 'escorted' || this.state === 'exiting') {
      if (this.path.length === 0) {
        this.state = 'gone';
      }
    }
  }

  /** Avanza el nodo actual de la ruta cuando el sprite alcanza `nextCell`. */
  consumePathStep(): void {
    if (this.path.length > 0) {
      this.path.shift();
      this.stuckTimer = 0;
    }
  }

  recomputePath(currentCell: GridPos, world: NpcWorldQuery): void {
    if (this.state === 'walking' && this.currentCandidate) {
      this.path = [...world.pathTo(currentCell, this.currentCandidate.targetCell)];
    } else if (this.state === 'escorted' || this.state === 'exiting') {
      const exit = world.getExitCell();
      this.path = exit ? [...world.pathTo(currentCell, exit)] : [];
    }
  }

  private handleStuck(currentCell: GridPos, world: NpcWorldQuery): void {
    this.consecutiveStucks += 1;
    this.stuckTimer = 0;
    this.currentCandidate = null;
    if (this.consecutiveStucks >= 2) {
      const exit = world.getExitCell();
      this.path = exit ? [...world.pathTo(currentCell, exit)] : [];
      this.state = this.path.length > 0 ? 'exiting' : 'gone';
      return;
    }
    this.waitBeforeChooseSec = 0;
    this.state = 'choosing';
  }

  private pickWeighted(candidates: readonly NpcActionCandidate[]): NpcActionCandidate {
    const total = candidates.reduce((acc, c) => acc + c.weight, 0);
    let roll = this.rng() * total;
    for (const c of candidates) {
      roll -= c.weight;
      if (roll <= 0) return c;
    }
    return candidates[candidates.length - 1]!;
  }
}
