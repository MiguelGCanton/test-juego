import { CONFIG } from './AppConfig';
import type { AppConfig } from './configSchema';

export type DecayConfig = AppConfig['decay'];

export function getDecayConfig(): DecayConfig {
  return CONFIG.decay;
}
