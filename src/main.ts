import Phaser from 'phaser';
import './style.css';
import { CONFIG } from './config/AppConfig';
import { GAME_HEIGHT, GAME_WIDTH, UI_COLORS } from './config/constants';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';
import { LevelSelectScene } from './scenes/LevelSelectScene';
import { LobbyScene } from './scenes/LobbyScene';
import { MenuScene } from './scenes/MenuScene';
import { OptionsScene } from './scenes/OptionsScene';
import { HowToPlayScene } from './scenes/HowToPlayScene';
import { PreloadScene } from './scenes/PreloadScene';
import { ResultsScene } from './scenes/ResultsScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: UI_COLORS.background,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: CONFIG?.debug.physics ?? false } },
  input: { gamepad: false, keyboard: false },
  scene: [BootScene, PreloadScene, MenuScene, OptionsScene, HowToPlayScene, LobbyScene, LevelSelectScene, GameScene, HudScene, ResultsScene],
});
