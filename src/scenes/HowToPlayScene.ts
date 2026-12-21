import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS, UI_COLORS } from '../config/constants';
import { getInput, getSound } from '../core/services';
import { addText, addTitle } from '../core/ui';

/**
 * Pantalla interactiva de Guía Visual e Instrucciones con las imágenes reales
 * de cada estación y objeto del juego.
 */
export class HowToPlayScene extends Phaser.Scene {
  private page = 0;
  private pageContainers: Phaser.GameObjects.Container[] = [];
  private footerText!: Phaser.GameObjects.Text;
  private readonly prevX = new Map<string, number>();

  constructor() {
    super(SCENE_KEYS.HowToPlay);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    addTitle(this, 'GUÍA VISUAL Y CONTROLES', 48, 36);

    this.pageContainers = [this.buildPage1(), this.buildPage2()];
    this.page = 0;
    this.updateVisibility();

    this.footerText = addText(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT - 32,
      '◀ / ▶ o AGARRAR cambia de página (1/2) · PAUSA vuelve al Menú',
      18,
      UI_COLORS.textMuted,
    );
  }

  private buildPage1(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);

    // Panel de controles
    const bg = this.add.graphics();
    bg.fillStyle(UI_COLORS.panel, 0.92);
    bg.fillRoundedRect(70, 96, GAME_WIDTH - 140, 150, 10);
    bg.lineStyle(2, UI_COLORS.accent, 0.8);
    bg.strokeRoundedRect(70, 96, GAME_WIDTH - 140, 150, 10);
    c.add(bg);

    c.add(addText(this, GAME_WIDTH / 2, 118, 'CONTROLES (1–4 JUGADORES)', 22, UI_COLORS.textAccent));
    c.add(
      addText(
        this,
        GAME_WIDTH / 2,
        158,
        'Teclado A: WASD mover · E Agarrar/Soltar · Q Usar/Procesar · Espacio Dash\nTeclado B: Flechas mover · . Agarrar · , Usar · M Dash   │   Mando: Stick · A Agarrar · X Usar · B Dash',
        16,
        UI_COLORS.text,
      ).setAlign('center'),
    );
    c.add(
      addText(
        this,
        GAME_WIDTH / 2,
        214,
        '💡 TRUCO: Mantén AGARRAR (0.25 s) y suelta para LANZAR ítems a tus compañeros o sobre fosos',
        16,
        UI_COLORS.textWarning,
      ),
    );

    // Recetas visuales con imágenes reales
    c.add(addText(this, GAME_WIDTH / 2, 280, 'CÓMO TRATAR A CADA PACIENTE (PASO A PASO)', 22, UI_COLORS.textAccent));

    const recipes: { title: string; icons: string[]; note: string }[] = [
      {
        title: '1. Herida (Leve)',
        icons: ['station-R', 'station-G', 'item-gasas', 'station-K', 'item-venda', 'station-B'],
        note: 'Triaje → Gasas → Curación → Venda → Cama',
      },
      {
        title: '2. Fiebre (Leve)',
        icons: ['station-R', 'station-P', 'item-vial', 'station-J', 'item-jeringa', 'station-B'],
        note: 'Triaje → Vial → Preparación → Jeringa → Cama',
      },
      {
        title: '3. Fractura (Grave)',
        icons: ['stretcher-body', 'station-X', 'station-B', 'item-venda', 'station-B'],
        note: 'Camilla → Rayos X → Cama → Aplicar Venda',
      },
      {
        title: '4. Cirugía (Grave)',
        icons: ['stretcher-body', 'item-anestesia', 'item-instrumental_limpio', 'station-Q', 'station-L', 'station-A'],
        note: 'Camilla + Anestesia + Estéril → Operar (×2) → Lavar y Esterilizar',
      },
    ];

    recipes.forEach((rec, idx) => {
      const y = 335 + idx * 82;
      const rowBg = this.add.graphics();
      rowBg.fillStyle(UI_COLORS.panelLight, 0.85);
      rowBg.fillRoundedRect(70, y - 30, GAME_WIDTH - 140, 66, 8);
      c.add(rowBg);

      c.add(addText(this, 92, y - 8, rec.title, 18, '#ffffff').setOrigin(0, 0.5));
      c.add(addText(this, 92, y + 14, rec.note, 13, UI_COLORS.textMuted).setOrigin(0, 0.5));

      let ix = 540;
      rec.icons.forEach((tex, i) => {
        if (this.textures.exists(tex)) {
          const img = this.add.image(ix, y, tex).setDisplaySize(tex === 'stretcher-body' ? 56 : 40, 40);
          c.add(img);
        }
        ix += tex === 'stretcher-body' ? 46 : 34;
        if (i < rec.icons.length - 1) {
          c.add(addText(this, ix + 10, y, '➔', 18, UI_COLORS.textWarning));
          ix += 34;
        }
      });
    });

    return c;
  }

  private buildPage2(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    c.add(addText(this, GAME_WIDTH / 2, 100, 'OBJETOS Y ESTACIONES ESPECIALES', 22, UI_COLORS.textAccent));

    const entries: { tex: string; name: string; desc: string }[] = [
      { tex: 'item-gasas', name: 'Gasas (G)', desc: 'Procésalas en [K] para crear una Venda.' },
      { tex: 'item-venda', name: 'Venda (K)', desc: 'Trata Heridas y Fracturas en la cama [B].' },
      { tex: 'item-vial', name: 'Vial (P)', desc: 'Procésalo en [J] para cargar una Jeringa.' },
      { tex: 'item-jeringa', name: 'Jeringa (J)', desc: 'Trata la Fiebre en la cama [B].' },
      { tex: 'item-sabanas', name: 'Sábanas (M)', desc: 'Limpian camas sucias con USAR (2 s).' },
      { tex: 'item-mopa', name: 'Mopa (M)', desc: 'Friega charcos del suelo (USAR 2 s).' },
      { tex: 'item-instrumental_limpio', name: 'Instrumental', desc: 'Sucio → Lavabo [L] → Autoclave [A] → Cirugía [Q].' },
      { tex: 'item-desfibrilador', name: 'Desfibrilador (F)', desc: 'Salva Código Azul (pesado, no se tira en [Z]).' },
      { tex: 'item-residuo', name: 'Residuo', desc: 'Material caducado. Tíralo en la basura [Z].' },
      { tex: 'station-H', name: 'Nevera (H)', desc: 'Pausa la caducidad de los ítems guardados.' },
      { tex: 'station-Z', name: 'Basura (Z)', desc: 'Destruye residuos y libera espacio.' },
      { tex: 'station-Y', name: 'Cápsulas Locas (Y)', desc: 'Da poderes: Turbo, Imán, Manos Rápidas, Swap.' },
      { tex: 'station-V', name: 'Tubo Neumático (V)', desc: 'Dispara ítems al instante a otra sala.' },
      { tex: 'station-S', name: 'Botón Pánico (S)', desc: 'Congela paciencia de pacientes y pausa NPCs.' },
      { tex: 'portal-O', name: 'Portales (O)', desc: 'Teletransportan entre esquinas del hospital.' },
      { tex: 'conveyor-right', name: 'Cintas y Plataformas', desc: 'Mueven al equipo; cuidado con caer al foso.' },
    ];

    entries.forEach((entry, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 75 + col * 575;
      const y = 148 + row * 64;

      const card = this.add.graphics();
      card.fillStyle(UI_COLORS.panel, 0.9);
      card.fillRoundedRect(x, y - 24, 545, 52, 6);
      c.add(card);

      if (this.textures.exists(entry.tex)) {
        c.add(this.add.image(x + 28, y + 2, entry.tex).setDisplaySize(38, 38));
      }
      c.add(addText(this, x + 58, y - 8, entry.name, 15, '#ffffff').setOrigin(0, 0.5));
      c.add(addText(this, x + 58, y + 12, entry.desc, 13, UI_COLORS.textMuted).setOrigin(0, 0.5));
    });

    return c;
  }

  private updateVisibility(): void {
    this.pageContainers.forEach((cont, i) => cont.setVisible(i === this.page));
    if (this.footerText) {
      this.footerText.setText(
        `◀ / ▶ o AGARRAR cambia de página (${this.page + 1}/${this.pageContainers.length}) · PAUSA vuelve al Menú`,
      );
    }
  }

  update(): void {
    const input = getInput(this);
    input.update();
    let dx = 0;
    let next = false;
    let back = false;

    for (const d of input.getDevices()) {
      const f = input.read(d.id);
      const px = this.prevX.get(d.id) ?? 0;
      if (Math.abs(f.moveX) > 0.5 && Math.abs(px) <= 0.5) dx = Math.sign(f.moveX);
      this.prevX.set(d.id, f.moveX);
      if (f.grabPressed) next = true;
      if (f.pausePressed) back = true;
    }

    if (dx !== 0 || next) {
      this.page = Phaser.Math.Wrap(this.page + (dx !== 0 ? dx : 1), 0, this.pageContainers.length);
      getSound(this)?.playMenuMove();
      this.updateVisibility();
    }

    if (back) {
      getSound(this)?.playMenuSelect();
      this.scene.start(SCENE_KEYS.Menu);
    }
  }
}
