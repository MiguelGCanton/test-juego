import type { GridPos } from '../levels/LevelLoader';
import type { Interactable, InteractionContext } from './Interactable';
import type { Patient } from '../patients/Patient';
import type { Item } from '../items/Item';
import type { ItemType } from '../items/ItemType';
import { ProgressTimer } from '../core/ProgressTimer';
import { BED_CLEANING_TIME_SEC } from '../config/constants';
import type { DecayConfig } from '../config/decay';
import type { VisualState, VisualStateProvider } from './VisualState';

export type BedState = 'limpia' | 'ocupada' | 'sucia';

/**
 * Cama 'B' del hospital donde se alojan, tratan y dan de alta a los pacientes.
 * Tras el alta pasa a 'sucia' y debe ser limpiada con 'sabanas' durante 2 segundos.
 */
export class Bed implements Interactable, VisualStateProvider {
  public readonly cell: GridPos;
  public readonly type = 'B';
  public state: BedState = 'limpia';
  public patient: Patient | null = null;
  public storedItem: Item | null = null;

  // Temporizador de tratamiento en cama (1.5 s)
  public readonly treatmentTimer = new ProgressTimer(1.5);
  public isTreating = false;

  // Temporizador de limpieza de cama sucia (2.0 s con sábanas; 3.5 s si muy sucia)
  public cleaningTimer = new ProgressTimer(BED_CLEANING_TIME_SEC);
  public isCleaning = false;
  public dirtySec = 0;
  public isVeryDirty = false;
  private dirtyStainLevel = 1;

  // Estado de emergencia Código Azul
  public hasCodeBlue = false;
  public codeBlueWorkers = 0;
  public codeBlueRequiredWorkers = 2;
  public codeBlueProgress = 0;

  private onDischargeCallback?: (patient: Patient, bed: Bed) => void;

  constructor(cell: GridPos, onDischarge?: (patient: Patient, bed: Bed) => void) {
    this.cell = cell;
    this.onDischargeCallback = onDischarge;
  }

  public get isClean(): boolean {
    return this.state === 'limpia' && this.patient === null;
  }

  public get isOccupied(): boolean {
    return this.patient !== null;
  }

  public get isDirty(): boolean {
    return this.state === 'sucia';
  }

  public assignPatient(patient: Patient): boolean {
    if (this.patient === patient) {
      patient.assignedBedCell = this.cell;
      this.state = 'ocupada';
      return true;
    }
    if (!this.isClean) return false;
    this.patient = patient;
    patient.assignedBedCell = this.cell;
    this.state = 'ocupada';
    this.treatmentTimer.reset();
    return true;
  }

  public releasePatient(dirtyAfterward = true): Patient | null {
    const p = this.patient;
    this.patient = null;
    this.state = dirtyAfterward ? 'sucia' : 'limpia';
    this.treatmentTimer.reset();
    this.isTreating = false;
    this.isCleaning = false;
    this.hasCodeBlue = false;
    return p;
  }

  public clean(): boolean {
    if (this.state !== 'sucia') return false;
    this.state = 'limpia';
    this.isCleaning = false;
    this.dirtySec = 0;
    this.isVeryDirty = false;
    this.dirtyStainLevel = 1;
    this.cleaningTimer = new ProgressTimer(BED_CLEANING_TIME_SEC);
    return true;
  }

  /** Avanza el deterioro de cama sucia si `decay.beds` está activo (T-71). */
  public tickDirty(dt: number, enabled: boolean, cfg: DecayConfig): void {
    if (!this.isDirty) {
      this.dirtySec = 0;
      this.isVeryDirty = false;
      this.dirtyStainLevel = 1;
      return;
    }
    if (!enabled) {
      this.dirtyStainLevel = 1;
      return;
    }
    if (this.isCleaning) return;

    this.dirtySec += Math.max(0, dt);
    const ratio = Math.min(1, this.dirtySec / Math.max(0.01, cfg.bed.veryDirtyAfterSec));
    this.dirtyStainLevel = cfg.bed.stainStart + (1 - cfg.bed.stainStart) * ratio;

    if (!this.isVeryDirty && this.dirtySec >= cfg.bed.veryDirtyAfterSec) {
      this.isVeryDirty = true;
      const prevRatio = this.cleaningTimer.progress;
      this.cleaningTimer = new ProgressTimer(cfg.bed.veryDirtyCleaningTimeSec);
      this.cleaningTimer.elapsedSec = prevRatio * this.cleaningTimer.durationSec;
    }
  }

  /**
   * Determina qué ítem requiere el paciente en cama para su tratamiento actual.
   */
  public getRequiredItemType(): ItemType | null {
    if (!this.patient) return null;
    const ailment = this.patient.ailment.id;
    if (ailment === 'herida') return 'venda';
    if (ailment === 'fractura') {
      return this.patient.xrayCompleted ? 'venda' : null;
    }
    if (ailment === 'fiebre') return 'jeringa';
    return null;
  }

  public onGrab(ctx: InteractionContext): boolean {
    if (ctx.player.carriedItem?.type === 'residuo') {
      return false;
    }
    return true;
  }

  public onUseHold(ctx: InteractionContext, deltaSec: number): void {
    // 1. Limpieza de cama sucia con sábanas
    if (this.isDirty) {
      if (ctx.player.carriedItem?.type === 'sabanas') {
        this.isCleaning = true;
        const cleaned = this.cleaningTimer.advance(deltaSec);
        if (cleaned) {
          ctx.player.drop(); // Consumir sábanas limpias
          this.clean();
        }
      } else {
        this.isCleaning = false;
      }
      return;
    }

    // 2. Tratamiento de paciente en cama
    if (!this.patient || this.patient.state === 'Esperando' || this.patient.state === 'Alta' || this.patient.state === 'Perdido') {
      this.isTreating = false;
      return;
    }

    const reqItem = this.getRequiredItemType();
    // Validar si el jugador lleva el ítem requerido
    if (reqItem && ctx.player.carriedItem?.type !== reqItem) {
      this.isTreating = false;
      return;
    }

    this.isTreating = true;
    this.patient.startTreatment();
    const completed = this.treatmentTimer.advance(deltaSec);

    if (completed) {
      this.isTreating = false;
      this.treatmentTimer.reset();

      // Consumir el ítem del jugador si fue necesario
      if (reqItem) {
        ctx.player.drop();
      }

      const dischargedPatient = this.patient;
      dischargedPatient.discharge();
      this.releasePatient(true); // Cama queda sucia

      if (this.onDischargeCallback) {
        this.onDischargeCallback(dischargedPatient, this);
      }
    }
  }

  public onUseEnd(_ctx: InteractionContext): void {
    this.isCleaning = false;
    if (this.isTreating && this.patient) {
      this.isTreating = false;
      this.patient.stopTreatment();
    }
  }

  /** Limpieza parcial ejecutada por un NPC hasta `maxProgress` (0..1); devuelve `true` al alcanzarlo. */
  public cleanByNpc(deltaSec: number, maxProgress = 1): boolean {
    if (!this.isDirty) {
      this.isCleaning = false;
      return false;
    }
    const targetElapsed = Math.min(1, maxProgress) * this.cleaningTimer.durationSec;
    if (this.cleaningTimer.elapsedSec >= targetElapsed) {
      this.isCleaning = false;
      return true;
    }
    this.isCleaning = true;
    const nextElapsed = Math.min(targetElapsed, this.cleaningTimer.elapsedSec + Math.max(0, deltaSec));
    this.cleaningTimer.elapsedSec = nextElapsed;
    if (nextElapsed >= this.cleaningTimer.durationSec) {
      this.clean();
    }
    return this.cleaningTimer.elapsedSec >= targetElapsed;
  }

  public pauseCleanByNpc(): void {
    this.isCleaning = false;
  }

  public canInteract(ctx: InteractionContext): boolean {
    if (ctx.player.carriedItem?.type === 'residuo') {
      return false;
    }
    if (this.isDirty) {
      return ctx.player.carriedItem?.type === 'sabanas';
    }
    if (this.isOccupied) {
      const req = this.getRequiredItemType();
      if (!req) return true;
      return ctx.player.carriedItem?.type === req;
    }
    return false;
  }

  public getVisualState(): VisualState {
    let variant = 'base';
    if (this.isDirty) {
      variant = this.isVeryDirty ? 'muy_sucia' : 'sucia';
    } else if (this.patient) {
      if (this.patient.state === 'Triado') {
        variant = 'asignada';
      } else {
        variant = 'ocupada';
      }
    }

    let activity: VisualState['activity'] = 'idle';
    if (this.hasCodeBlue) {
      activity = 'alert';
    } else if (this.isTreating || this.isCleaning) {
      activity = 'working';
    } else if (this.isOccupied || this.isDirty) {
      activity = 'loaded';
    }

    let progress: VisualState['progress'] = null;
    if (this.hasCodeBlue) {
      progress = { value: this.codeBlueProgress, kind: 'alerta' };
    } else if (this.isCleaning) {
      progress = { value: this.cleaningTimer.progress, kind: 'limpieza' };
    } else if (this.isTreating) {
      progress = { value: this.treatmentTimer.progress, kind: 'tratamiento' };
    }

    const stain = this.isDirty
      ? (this.isCleaning ? Math.max(0, this.dirtyStainLevel * (1 - this.cleaningTimer.progress)) : this.dirtyStainLevel)
      : 0;

    const workers = this.hasCodeBlue
      ? { current: this.codeBlueWorkers, required: this.codeBlueRequiredWorkers }
      : null;

    const badge = this.hasCodeBlue ? 'warning' : null;

    const reqItem = this.isTreating ? this.getRequiredItemType() : null;
    const item = reqItem
      ? { type: reqItem }
      : this.storedItem
        ? { type: this.storedItem.type }
        : null;

    return {
      variant,
      activity,
      item,
      progress,
      workers,
      badge,
      stain,
    };
  }
}
