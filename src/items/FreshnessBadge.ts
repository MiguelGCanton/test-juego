import Phaser from 'phaser';
import { getDecayConfig } from '../config/decay';

/**
 * Indicador visual continuo de frescura sobre el icono de un ítem (MEC-09, T-70).
 * No dibuja nada si `ratio === undefined`.
 */
export class FreshnessBadge {
  private readonly ring: Phaser.GameObjects.Graphics;
  private readonly fx: Phaser.GameObjects.Graphics;
  private elapsed = 0;
  private smellTimer = 0;

  constructor(scene: Phaser.Scene, parent?: Phaser.GameObjects.Container, depth = 16) {
    this.ring = scene.add.graphics().setDepth(depth).setVisible(false);
    this.fx = scene.add.graphics().setDepth(depth + 1).setVisible(false);
    if (parent) {
      parent.add(this.ring);
      parent.add(this.fx);
    }
  }

  public update(
    dt: number,
    ratio: number | undefined,
    targetIcon: Phaser.GameObjects.Image,
    x = 0,
    y = 0,
  ): void {
    if (ratio === undefined) {
      this.ring.setVisible(false);
      this.fx.setVisible(false);
      targetIcon.clearTint();
      targetIcon.setAlpha(1);
      return;
    }

    const cfg = getDecayConfig();
    this.elapsed += dt;
    this.smellTimer += dt;

    const clamped = Math.max(0, Math.min(1, ratio));
    this.ring.setVisible(true).setPosition(x, y);
    this.ring.clear();

    let color = 0x2ecc71; // Fresco
    let tint = 0xffffff;
    if (clamped < cfg.stage.critico) {
      color = 0xe74c3c; // Crítico
      tint = 0xa67c52;
    } else if (clamped < cfg.stage.pasandose) {
      color = 0xf1c40f; // Pasándose
      tint = 0xffeaa7;
    }

    this.ring.lineStyle(3, 0x0a0f18, 0.7);
    this.ring.strokeCircle(0, 0, 20);
    if (clamped > 0) {
      this.ring.lineStyle(3, color, 1);
      this.ring.beginPath();
      this.ring.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamped, false);
      this.ring.strokePath();
    }

    targetIcon.setTint(tint);

    // Parpadeo a 4 Hz en los últimos segundos críticos
    if (clamped > 0 && clamped < cfg.stage.critico * 0.5) {
      targetIcon.setAlpha(Math.floor(this.elapsed * 8) % 2 === 0 ? 1 : 0.45);
    } else {
      targetIcon.setAlpha(1);
    }

    // Líneas de olor cada 1.5 s en pasándose/crítico y 2 moscas en crítico
    this.fx.setPosition(x, y);
    this.fx.clear();
    if (clamped < cfg.stage.pasandose) {
      this.fx.setVisible(true);
      const smellPhase = this.smellTimer % 1.5;
      if (smellPhase < 0.7) {
        this.fx.lineStyle(1.5, 0xc8d6e5, 0.75);
        const dy = -18 - smellPhase * 12;
        this.fx.lineBetween(-6, dy, -4, dy - 6);
        this.fx.lineBetween(4, dy, 6, dy - 6);
      }
      if (clamped < cfg.stage.critico) {
        this.fx.fillStyle(0x1e272e, 1);
        for (let i = 0; i < 2; i++) {
          const angle = this.elapsed * 5 + i * Math.PI;
          this.fx.fillCircle(Math.cos(angle) * 18, Math.sin(angle) * 14, 2.5);
        }
      }
    } else {
      this.fx.setVisible(false);
    }
  }

  public destroy(): void {
    this.ring.destroy();
    this.fx.destroy();
  }
}
