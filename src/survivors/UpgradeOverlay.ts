import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants';
import type { UpgradeDefinition, UpgradeId } from './UpgradeCatalog';

/**
 * Selector modal de 3 mejoras estilo Vampire Survivors.
 * Se renderiza en HudScene para mantener escala 1:1 incluso en mapas anchos.
 * Soporta teclas [1][2][3], flechas/A-D + Enter/Espacio/E y clic de ratón.
 */
export class UpgradeOverlay {
  private readonly scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container | null = null;
  private choices: UpgradeDefinition[] = [];
  private selectedIndex = 0;
  private cardBorders: Phaser.GameObjects.Graphics[] = [];
  private onPickCallback: ((id: UpgradeId) => void) | null = null;
  private keyHandler: ((event: KeyboardEvent) => void) | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public get isOpen(): boolean {
    return this.container !== null;
  }

  public show(
    level: number,
    choices: UpgradeDefinition[],
    currentRanks: Record<string, number>,
    onPick: (id: UpgradeId) => void
  ): void {
    this.close();
    if (choices.length === 0) return;

    this.choices = choices;
    this.selectedIndex = 0;
    this.onPickCallback = onPick;
    this.cardBorders = [];

    const root = this.scene.add.container(0, 0).setDepth(100);
    this.container = root;

    // Fondo oscuro translúcido
    const backdrop = this.scene.add.graphics();
    backdrop.fillStyle(0x050914, 0.84);
    backdrop.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    root.add(backdrop);

    // Título llamativo
    const title = this.scene.add
      .text(GAME_WIDTH / 2, 108, `⬆ ¡SUBIDA DE NIVEL! (NV. ${level})`, {
        fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
        fontSize: '40px',
        color: '#ffc857',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    root.add(title);

    const subtitle = this.scene.add
      .text(
        GAME_WIDTH / 2,
        156,
        'Elige 1 mejora loca para tu equipo · [1] [2] [3] · [A/D + Enter] · Clic',
        {
          fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
          fontSize: '18px',
          color: '#b8c4d8',
        }
      )
      .setOrigin(0.5);
    root.add(subtitle);

    const cardW = 320;
    const cardH = 360;
    const gap = 36;
    const totalW = choices.length * cardW + (choices.length - 1) * gap;
    const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;
    const cardY = 390;

    choices.forEach((choice, idx) => {
      const cx = startX + idx * (cardW + gap);
      const rank = currentRanks[choice.id] ?? 0;

      const cardBg = this.scene.add.graphics();
      cardBg.fillStyle(0x16243a, 0.98);
      cardBg.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
      root.add(cardBg);

      const border = this.scene.add.graphics();
      this.cardBorders.push(border);
      root.add(border);

      // Insignia de tecla [1] [2] [3]
      const keyPill = this.scene.add
        .text(cx - cardW / 2 + 28, cardY - cardH / 2 + 26, `[${idx + 1}]`, {
          fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
          fontSize: '18px',
          color: '#0e1726',
          backgroundColor: '#ffc857',
          padding: { x: 8, y: 3 },
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      root.add(keyPill);

      // Badge de nivel
      const lvlBadge = this.scene.add
        .text(
          cx + cardW / 2 - 20,
          cardY - cardH / 2 + 26,
          rank === 0 ? 'NUEVO' : `NV.${rank} → ${rank + 1}`,
          {
            fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
            fontSize: '15px',
            color: '#2ec4b6',
            fontStyle: 'bold',
          }
        )
        .setOrigin(1, 0.5);
      root.add(lvlBadge);

      // Emoji grande
      const emoji = this.scene.add
        .text(cx, cardY - 82, choice.emoji, {
          fontSize: '64px',
        })
        .setOrigin(0.5);
      root.add(emoji);

      // Nombre
      const nameTxt = this.scene.add
        .text(cx, cardY - 4, choice.name, {
          fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
          fontSize: '23px',
          color: '#ffffff',
          fontStyle: 'bold',
          align: 'center',
          wordWrap: { width: cardW - 32 },
        })
        .setOrigin(0.5);
      root.add(nameTxt);

      // Frase graciosa
      const tagTxt = this.scene.add
        .text(cx, cardY + 52, `"${choice.tagline}"`, {
          fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
          fontSize: '15px',
          color: '#ffc857',
          fontStyle: 'italic',
          align: 'center',
          wordWrap: { width: cardW - 36 },
        })
        .setOrigin(0.5);
      root.add(tagTxt);

      // Efecto real
      const effectTxt = this.scene.add
        .text(cx, cardY + 114, choice.effectText, {
          fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
          fontSize: '16px',
          color: '#d6e4f0',
          align: 'center',
          wordWrap: { width: cardW - 34 },
        })
        .setOrigin(0.5);
      root.add(effectTxt);

      // Zona interactiva con ratón
      const hitZone = this.scene.add
        .zone(cx, cardY, cardW, cardH)
        .setInteractive({ useHandCursor: true });
      hitZone.on('pointerover', () => {
        this.selectedIndex = idx;
        this.redrawSelection(startX, cardY, cardW, cardH, gap);
      });
      hitZone.on('pointerdown', () => {
        this.confirm(idx);
      });
      root.add(hitZone);
    });

    this.redrawSelection(startX, cardY, cardW, cardH, gap);

    this.keyHandler = (ev: KeyboardEvent) => {
      if (!this.isOpen) return;
      if (ev.key === '1' && this.choices[0]) {
        this.confirm(0);
      } else if (ev.key === '2' && this.choices[1]) {
        this.confirm(1);
      } else if (ev.key === '3' && this.choices[2]) {
        this.confirm(2);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        this.selectedIndex = (this.selectedIndex + this.choices.length - 1) % this.choices.length;
        this.redrawSelection(startX, cardY, cardW, cardH, gap);
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        this.selectedIndex = (this.selectedIndex + 1) % this.choices.length;
        this.redrawSelection(startX, cardY, cardW, cardH, gap);
      } else if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'e' || ev.key === 'E') {
        ev.preventDefault();
        this.confirm(this.selectedIndex);
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  private redrawSelection(
    startX: number,
    cardY: number,
    cardW: number,
    cardH: number,
    gap: number
  ): void {
    this.cardBorders.forEach((g, idx) => {
      g.clear();
      const cx = startX + idx * (cardW + gap);
      const isSel = idx === this.selectedIndex;
      const accent = this.choices[idx]?.accentColor ?? 0x2ec4b6;
      g.lineStyle(isSel ? 5 : 2, isSel ? 0xffc857 : accent, isSel ? 1 : 0.7);
      g.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
    });
  }

  private confirm(index: number): void {
    const choice = this.choices[index];
    const cb = this.onPickCallback;
    this.close();
    if (choice && cb) {
      cb(choice.id);
    }
  }

  public close(): void {
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    this.container?.destroy();
    this.container = null;
    this.cardBorders = [];
    this.choices = [];
    this.onPickCallback = null;
  }
}
