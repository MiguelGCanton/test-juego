import { CONFIG } from './AppConfig';
import type { AppConfig } from './configSchema';

export type NpcConfig = AppConfig['npc'];

export function getNpcConfig(): NpcConfig {
  return CONFIG.npc;
}
