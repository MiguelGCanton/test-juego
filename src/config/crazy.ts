import { CONFIG } from './AppConfig';
import type { AppConfig } from './configSchema';

export type CrazyConfig = AppConfig['crazy'];

export function getCrazyConfig(): CrazyConfig {
  return CONFIG.crazy;
}
