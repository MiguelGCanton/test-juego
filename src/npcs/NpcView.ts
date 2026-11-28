import Phaser from 'phaser';
import type { NpcConfig } from '../config/npcs';
import { WorldProgressBar } from '../core/WorldProgressBar';
import { cellToWorld, worldToCell, type GridPos } from '../levels/LevelLoader';
import type { NpcSpec } from '../levels/types';
import type { Player } from '../players/Player';
import {
  completeBecarioBySupervision,
  startBecarioAction,
  tickBecarioAction,
  type BecarioActionSession,
  type BecarioWorld,
} from './actions/becario';
import {
  startVisitanteAction,
  tickVisitanteAction,
  type VisitanteActionSession,
  type VisitanteWorld,
} from './actions/visitante';
import { createSeededRng, NpcBrain, type NpcWorldQuery } from './NpcBrain';

export interface NpcViewCallbacks {
  onSupervised(bonusPoints: number): void;
  onEscorted(kind: 'becario' | 'visitante'): void;
}

/**
 * Vista Phaser de un NPC torpe (MEC-08).
 * Dibuja el sprite, burbuja de acción, "!" parpadeante en el objetivo y barra punteada.
 */
export class NpcView {
  public readonly brain: NpcBrain;
  public readonly sprite: Phaser.Physics.Arcade.Image;
  private readonly scene: Phaser.Scene;
  private readonly cfg: NpcConfig;
  private readonly rng: () => number;
  private readonly callbacks: NpcViewCallbacks;
  private readonly bubbleText: Phaser.GameObjects.Text;
  private readonly targetAlertText: Phaser.GameObjects.Text;
  private readonly progressBar: WorldProgressBar;
  private readonly interactBar: WorldProgressBar;

  private becarioSession: BecarioActionSession | null = null;
  private visitanteSession: VisitanteActionSession | null = null;
  private interactHoldSec = 0;
  private blinkTimer = 0;

  constructor(
    scene: Phaser.Scene,
    spec: NpcSpec,
    spawnCell: GridPos,
    cfg: NpcConfig,
    callbacks: NpcViewCallbacks,
    seed = 1337,
  ) {
    this.scene = scene;
    this.cfg = cfg;
    this.rng = createSeededRng(seed);
    this.callbacks = callbacks;
    this.brain = new NpcBrain(spec, cfg, this.rng);

    const pos = cellToWorld(spawnCell.col, spawnCell.row);
    const tex = spec.kind === 'becario' ? 'npc-becario' : 'npc-visitante';
    this.sprite = scene.physics.add.image(pos.x, pos.y, tex).setDepth(12);
    this.sprite.setCircle(18, 3, 3);

    this.bubbleText = scene.add
      .text(pos.x, pos.y - 32, spec.kind === 'becario' ? '?' : '☕', {
        fontSize: '18px',
        color: '#ffffff',
        backgroundColor: '#16243a',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(21);

    this.targetAlertText = scene.add
      .text(pos.x, pos.y, '!', {
        fontSize: '26px',
        color: '#ffc857',
        fontStyle: 'bold',
        stroke: '#0e1726',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22)
      .setVisible(false);

    this.progressBar = new WorldProgressBar(scene, pos.x, pos.y - 48, { dashed: true });
    this.interactBar = new WorldProgressBar(scene, pos.x, pos.y + 30);

    this.brain.start();
    scene.events.emit('npc:enter', { kind: spec.kind, cell: spawnCell });
  }

  public getCurrentCell(): GridPos {
    return worldToCell(this.sprite.x, this.sprite.y);
  }

  public isGone(): boolean {
    return this.brain.getState() === 'gone';
  }

  public handleGrab(player: Player): boolean {
    if (this.brain.kind === 'becario' && this.becarioSession?.carriedItem && !player.hasItem()) {
      const ok = player.pickUp(this.becarioSession.carriedItem);
      if (ok) {
        this.becarioSession.carriedItem = null;
        this.brain.cancelAction();
        this.becarioSession = null;
        return true;
      }
    }
    return false;
  }

  public handleUseHold(player: Player, dt: number, world: NpcWorldQuery): void {
    void player;
    const state = this.brain.getState();

    if (this.brain.kind === 'becario' && state === 'acting' && this.becarioSession) {
      this.interactHoldSec += dt;
      this.interactBar.setVisible(true);
      this.interactBar.setProgress(this.interactHoldSec / this.cfg.superviseTimeSec, 'tratamiento');
      if (this.interactHoldSec >= this.cfg.superviseTimeSec) {
        this.interactHoldSec = 0;
        this.interactBar.setVisible(false);
        completeBecarioBySupervision(this.becarioSession);
        this.becarioSession = null;
        this.brain.finishAction();
        this.callbacks.onSupervised(this.cfg.superviseBonus);
        this.scene.events.emit('npc:action-done', { kind: 'becario', supervised: true });
      }
      return;
    }

    if (this.brain.kind === 'visitante' && state !== 'escorted' && state !== 'gone') {
      this.interactHoldSec += dt;
      this.interactBar.setVisible(true);
      this.interactBar.setProgress(this.interactHoldSec / this.cfg.escortTimeSec, 'carga');
      if (this.interactHoldSec >= this.cfg.escortTimeSec) {
        this.interactHoldSec = 0;
        this.interactBar.setVisible(false);
        this.visitanteSession = null;
        this.brain.escortToExit(this.getCurrentCell(), world);
        this.callbacks.onEscorted('visitante');
        this.scene.events.emit('npc:escorted', { kind: 'visitante' });
      }
    }
  }

  public handleUseEnd(): void {
    this.interactHoldSec = 0;
    this.interactBar.setVisible(false);
  }

  public handleDashHit(): void {
    if (this.brain.kind === 'visitante') {
      this.visitanteSession = null;
      this.brain.interruptByDash();
    }
  }

  public update(
    dt: number,
    world: NpcWorldQuery,
    becarioWorld: BecarioWorld,
    visitanteWorld: VisitanteWorld,
    players: readonly Player[],
    stretcherSprite: Phaser.GameObjects.Container | Phaser.GameObjects.Image | null,
  ): void {
    const prevState = this.brain.getState();
    const cell = this.getCurrentCell();
    this.brain.update(dt, cell, world);
    const state = this.brain.getState();

    // Si acaba de pasar a 'acting', iniciar sesión de acción
    if (prevState !== 'acting' && state === 'acting') {
      const cand = this.brain.getCurrentCandidate();
      if (cand) {
        this.scene.events.emit('npc:action-start', { kind: this.brain.kind, action: cand.action });
        if (this.brain.kind === 'becario') {
          this.becarioSession = startBecarioAction(cand, becarioWorld, this.cfg, this.rng);
          if (!this.becarioSession) this.brain.cancelAction();
        } else {
          this.visitanteSession = startVisitanteAction(cand, visitanteWorld, this.cfg);
          if (!this.visitanteSession) this.brain.cancelAction();
        }
      }
    }

    // Si canceló la acción desde fuera
    if (state !== 'acting') {
      this.becarioSession = null;
      this.visitanteSession = null;
    }

    // Avanzar acción en curso
    if (state === 'acting') {
      if (this.brain.kind === 'becario' && this.becarioSession) {
        const res = tickBecarioAction(this.becarioSession, dt);
        this.brain.setActionProgress(res.progress);
        if (res.done) {
          this.becarioSession = null;
          this.brain.finishAction();
          this.scene.events.emit('npc:action-done', { kind: 'becario', supervised: false });
        }
      } else if (this.brain.kind === 'visitante' && this.visitanteSession) {
        const res = tickVisitanteAction(this.visitanteSession, dt, visitanteWorld);
        this.brain.setActionProgress(res.progress);
        if (res.cancelled) {
          this.visitanteSession = null;
          this.brain.cancelAction();
        } else if (res.done) {
          this.visitanteSession = null;
          this.brain.finishAction();
          this.scene.events.emit('npc:action-done', { kind: 'visitante', supervised: false });
        }
      }
    }

    // Movimiento por ruta si no hay apagón
    if (!world.isBlackout() && (state === 'walking' || state === 'escorted' || state === 'exiting')) {
      const path = this.brain.getPath();
      if (path.length > 0) {
        const nextCell = path[0]!;
        const target = cellToWorld(nextCell.col, nextCell.row);
        const speed = this.brain.kind === 'becario' ? this.cfg.becario.speed : this.cfg.visitante.speed;
        const dx = target.x - this.sprite.x;
        const dy = target.y - this.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= speed * dt + 2) {
          this.sprite.setPosition(target.x, target.y);
          this.brain.consumePathStep();
        } else {
          this.sprite.x += (dx / dist) * speed * dt;
          this.sprite.y += (dy / dist) * speed * dt;
        }
      }
    }

    // Colisión suave con jugadores y apartarse de la camilla
    for (const p of players) {
      const dx = this.sprite.x - p.x;
      const dy = this.sprite.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 34) {
        const push = (34 - dist) * 0.5;
        this.sprite.x += (dx / dist) * push;
        this.sprite.y += (dy / dist) * push;
      }
      if (p.dashTimer > 0 && dist < 44) {
        this.handleDashHit();
      }
    }

    if (stretcherSprite) {
      const dx = this.sprite.x - stretcherSprite.x;
      const dy = this.sprite.y - stretcherSprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 56) {
        const push = 56 - dist;
        this.sprite.x += (dx / dist) * push;
        this.sprite.y += (dy / dist) * push;
      }
    }

    // Sincronizar visuales
    this.syncVisuals(dt);

    if (this.brain.getState() === 'gone') {
      this.scene.events.emit('npc:exit', { kind: this.brain.kind });
    }
  }

  private syncVisuals(dt: number): void {
    const intent = this.brain.getIntent();
    this.bubbleText.setPosition(this.sprite.x, this.sprite.y - 32);
    this.progressBar.setPosition(this.sprite.x, this.sprite.y - 48);
    this.interactBar.setPosition(this.sprite.x, this.sprite.y + 30);

    if (intent.state === 'stumbling') {
      this.bubbleText.setText('💫');
    } else if (intent.state === 'escorted' || intent.state === 'exiting') {
      this.bubbleText.setText('🚪');
    } else if (intent.icon) {
      this.bubbleText.setText(intent.icon);
    } else {
      this.bubbleText.setText(this.brain.kind === 'becario' ? '?' : '☕');
    }

    if (intent.state === 'warning' && intent.targetCell) {
      const tPos = cellToWorld(intent.targetCell.col, intent.targetCell.row);
      this.blinkTimer += dt;
      this.targetAlertText.setPosition(tPos.x, tPos.y - 18);
      this.targetAlertText.setVisible(Math.floor(this.blinkTimer * 4) % 2 === 0);
    } else {
      this.targetAlertText.setVisible(false);
    }

    if (intent.state === 'acting' && intent.actionProgress > 0) {
      this.progressBar.setVisible(true);
      this.progressBar.setProgress(intent.actionProgress, 'proceso');
    } else {
      this.progressBar.setVisible(false);
    }
  }

  public destroy(): void {
    this.sprite.destroy();
    this.bubbleText.destroy();
    this.targetAlertText.destroy();
    this.progressBar.container.destroy();
    this.interactBar.container.destroy();
  }
}
