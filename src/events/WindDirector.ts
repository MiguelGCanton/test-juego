export interface WindConfig {
  intervalSec: number;
  durationSec: number;
  warnSec: number;
  force: number;
}

const WIND_DIRS = [
  { dx: 1, dy: 0, label: '→' },
  { dx: -1, dy: 0, label: '←' },
  { dx: 0, dy: 1, label: '↓' },
  { dx: 0, dy: -1, label: '↑' },
] as const;

/**
 * Director puro de ráfagas de viento e inversión de cintas (MEC-13, T-98).
 */
export class WindDirector {
  private readonly cfg: WindConfig;
  private readonly rng: () => number;
  private timerSec = 0;
  public isWarning = false;
  public isBlowing = false;
  public reversedConveyors = false;
  public currentDir: { dx: number; dy: number; label: string } = WIND_DIRS[0];

  constructor(cfg: WindConfig, rng: () => number = Math.random) {
    this.cfg = cfg;
    this.rng = rng;
  }

  public update(dt: number): { gustStarted: boolean; gustEnded: boolean } {
    this.timerSec += Math.max(0, dt);
    let gustStarted = false;
    let gustEnded = false;

    if (!this.isBlowing) {
      if (!this.isWarning && this.timerSec >= this.cfg.intervalSec - this.cfg.warnSec) {
        this.currentDir = WIND_DIRS[Math.floor(this.rng() * WIND_DIRS.length)]!;
        this.isWarning = true;
      }
      if (this.timerSec >= this.cfg.intervalSec) {
        this.isWarning = false;
        this.isBlowing = true;
        this.timerSec = 0;
        gustStarted = true;
      }
    } else if (this.timerSec >= this.cfg.durationSec) {
      this.isBlowing = false;
      this.timerSec = 0;
      this.reversedConveyors = !this.reversedConveyors;
      gustEnded = true;
    }

    return { gustStarted, gustEnded };
  }

  public getForceVector(): { fx: number; fy: number } {
    if (!this.isBlowing) return { fx: 0, fy: 0 };
    return {
      fx: this.currentDir.dx * this.cfg.force,
      fy: this.currentDir.dy * this.cfg.force,
    };
  }
}
