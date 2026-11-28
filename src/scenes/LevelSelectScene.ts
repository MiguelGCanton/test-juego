import Phaser from 'phaser';
import { GAME_WIDTH, SCENE_KEYS, UI_COLORS } from '../config/constants';
import { isEnabled } from '../config/features';
import { getFeatures, getInput, getSound } from '../core/services';
import { addText, addTitle } from '../core/ui';
import { LEVELS, type LevelData } from '../levels/types';

export class LevelSelectScene extends Phaser.Scene {
  private selected = 0;
  private labels: Phaser.GameObjects.Text[] = [];
  private readonly prevX = new Map<string, number>();
  private readonly prevY = new Map<string, number>();

  constructor() {
    super(SCENE_KEYS.LevelSelect);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addTitle(this, 'ELIGE NIVEL', 70, 48);
    addText(
      this,
      GAME_WIDTH / 2,
      126,
      'Cruceta / Flechas para elegir · AGARRAR para jugar',
      20,
      UI_COLORS.textMuted,
    );

    const flags = getFeatures(this);
    const cols = 2;
    const colWidth = 540;
    const startX = GAME_WIDTH / 2 - colWidth / 2;
    const startY = 200;
    const rowStep = 96;

    this.labels = LEVELS.map((l, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * colWidth;
      const y = startY + row * rowStep;

      const chips: string[] = [];
      const ext = l as LevelData & { npcs?: readonly unknown[]; decay?: unknown };
      if (ext.npcs?.length) {
        chips.push(isEnabled(flags, 'npcs') ? '[NPC]' : '[NPC off]');
      }
      if (ext.decay) {
        chips.push(isEnabled(flags, 'decay') ? '[Deterioro]' : '[Deterioro off]');
      }
      if (l.movingPlatforms?.length || l.autoGates?.length) {
        chips.push(isEnabled(flags, 'movingStage') ? '[Móvil]' : '[Móvil off]');
      }
      const suffix = chips.length ? `\n${chips.join(' ')}` : '';
      const numLabel = l.id.replace('nivel-', 'Nivel ');
      return addText(this, x, y, `${numLabel} · ${l.name}${suffix}`, 23).setAlign('center');
    });

    this.selected = 0;
  }

  update(): void {
    const input = getInput(this);
    input.update();
    let dx = 0;
    let dy = 0;
    let confirm = false;

    for (const d of input.getDevices()) {
      const f = input.read(d.id);
      const px = this.prevX.get(d.id) ?? 0;
      const py = this.prevY.get(d.id) ?? 0;
      if (Math.abs(f.moveX) > 0.5 && Math.abs(px) <= 0.5) dx = Math.sign(f.moveX);
      if (Math.abs(f.moveY) > 0.5 && Math.abs(py) <= 0.5) dy = Math.sign(f.moveY);
      this.prevX.set(d.id, f.moveX);
      this.prevY.set(d.id, f.moveY);
      if (f.grabPressed) confirm = true;
    }

    const delta = dx + dy * 2;
    if (delta !== 0) {
      this.selected = Phaser.Math.Wrap(this.selected + delta, 0, LEVELS.length);
      getSound(this)?.playMenuMove();
    }

    this.labels.forEach((t, i) => t.setColor(i === this.selected ? UI_COLORS.textAccent : UI_COLORS.text));
    if (confirm) {
      getSound(this)?.playMenuSelect();
      this.scene.start(SCENE_KEYS.Game, { levelId: LEVELS[this.selected]!.id });
    }
  }
}
