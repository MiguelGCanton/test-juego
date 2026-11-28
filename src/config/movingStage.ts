import { CONFIG } from './AppConfig';
import type { AppConfig } from './configSchema';

export type MovingStageConfig = AppConfig['movingStage'];

export function getMovingStageConfig(): MovingStageConfig {
  return CONFIG.movingStage;
}
