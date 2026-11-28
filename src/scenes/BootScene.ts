import Phaser from 'phaser';
import { CONFIG_ERROR } from '../config/AppConfig';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS, UI_COLORS } from '../config/constants';
import { initServices } from '../core/services';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Boot);
  }

  create(): void {
    if (CONFIG_ERROR) {
      this.cameras.main.setBackgroundColor(UI_COLORS.background);
      this.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 'Error de configuración (application.properties)', {
          fontSize: '28px',
          color: '#ff5a5f',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, CONFIG_ERROR, {
          fontSize: '18px',
          color: UI_COLORS.text,
          wordWrap: { width: GAME_WIDTH - 120 },
          align: 'center',
        })
        .setOrigin(0.5);
      return;
    }

    initServices(this.game);
    this.scene.start(SCENE_KEYS.Preload);
  }
}
