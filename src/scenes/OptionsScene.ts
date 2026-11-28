import Phaser from 'phaser';
import { GAME_WIDTH, SCENE_KEYS, UI_COLORS } from '../config/constants';
import {
  FEATURE_CATALOG,
  isEnabled,
  parseFlagQuery,
  type FeatureFlagMap,
  type FeatureId,
} from '../config/features';
import { FeatureStore } from '../core/FeatureStore';
import { getFeatures, getInput, getSound, refreshFeaturesSnapshot } from '../core/services';
import { addText, addTitle } from '../core/ui';

type RowItem =
  | { kind: 'feature'; id: FeatureId; label: string; phase: number; isChild: boolean }
  | { kind: 'reset'; label: string };

export class OptionsScene extends Phaser.Scene {
  private readonly store = new FeatureStore();
  private readonly prevY = new Map<string, number>();
  private rows: RowItem[] = [];
  private rowTexts: Phaser.GameObjects.Text[] = [];
  private selected = 0;
  private urlOverrides: Partial<Record<FeatureId, boolean>> = {};

  constructor() {
    super(SCENE_KEYS.Options);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addTitle(this, 'FUNCIONES EXPERIMENTALES', 56, 38);
    addText(
      this,
      GAME_WIDTH / 2,
      102,
      'Arriba/Abajo · AGARRAR alterna · PAUSA vuelve',
      20,
      UI_COLORS.textMuted,
    );

    const search = typeof window !== 'undefined' ? window.location.search : '';
    const flagsParam = new URLSearchParams(search).get('flags');
    this.urlOverrides = flagsParam ? parseFlagQuery(flagsParam) : {};

    this.rows = [
      ...FEATURE_CATALOG.map((meta) => ({
        kind: 'feature' as const,
        id: meta.id,
        label: meta.label,
        phase: meta.phase,
        isChild: Boolean(meta.parent),
      })),
      { kind: 'reset', label: '[ Restablecer valores por defecto ]' },
    ];

    const startY = 142;
    const stepY = 28;
    this.rowTexts = this.rows.map((row, idx) =>
      addText(
        this,
        row.kind === 'feature' && row.isChild ? 160 : 120,
        startY + idx * stepY,
        '',
        18,
        UI_COLORS.text,
      ).setOrigin(0, 0.5),
    );

    this.selected = 0;
    this.renderRows();
  }

  private renderRows(): void {
    const flags: FeatureFlagMap = getFeatures(this);
    this.rows.forEach((row, idx) => {
      const txt = this.rowTexts[idx]!;
      const isSelected = idx === this.selected;
      if (row.kind === 'reset') {
        txt.setText(`${isSelected ? '▶ ' : '  '}${row.label}`);
        txt.setColor(isSelected ? UI_COLORS.textWarning : UI_COLORS.textMuted);
        txt.setAlpha(1);
        return;
      }

      const active = isEnabled(flags, row.id);
      const rawOn = flags[row.id];
      const meta = FEATURE_CATALOG.find((m) => m.id === row.id)!;
      const parentOff = meta.parent ? !isEnabled(flags, meta.parent) : false;
      const urlForced = Object.prototype.hasOwnProperty.call(this.urlOverrides, row.id);
      const badge = rawOn ? '[ON]' : '[OFF]';
      const suffix = urlForced ? '  (Anulado por URL)' : '';
      const prefix = isSelected ? '▶ ' : '  ';
      txt.setText(`${prefix}F${row.phase} · ${badge} ${row.label}${suffix}`);
      txt.setAlpha(parentOff ? 0.45 : 1);
      if (isSelected) {
        txt.setColor(UI_COLORS.textAccent);
      } else {
        txt.setColor(active ? UI_COLORS.text : UI_COLORS.textMuted);
      }
    });
  }

  update(): void {
    const input = getInput(this);
    input.update();
    let dy = 0;
    let toggle = false;
    let back = false;

    for (const d of input.getDevices()) {
      const f = input.read(d.id);
      const prev = this.prevY.get(d.id) ?? 0;
      if (Math.abs(f.moveY) > 0.5 && Math.abs(prev) <= 0.5) dy = Math.sign(f.moveY);
      this.prevY.set(d.id, f.moveY);
      if (f.grabPressed) toggle = true;
      if (f.pausePressed) back = true;
    }

    if (dy) {
      this.selected = Phaser.Math.Wrap(this.selected + dy, 0, this.rows.length);
      getSound(this)?.playMenuMove();
      this.renderRows();
    }

    if (toggle) {
      const row = this.rows[this.selected]!;
      if (row.kind === 'reset') {
        this.store.clear();
      } else {
        const flags = getFeatures(this);
        this.store.setFeature(row.id, !flags[row.id]);
      }
      refreshFeaturesSnapshot(this);
      getSound(this)?.playMenuSelect();
      this.renderRows();
    }

    if (back) {
      getSound(this)?.playMenuSelect();
      this.scene.start(SCENE_KEYS.Menu);
    }
  }
}
