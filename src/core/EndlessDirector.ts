/**
 * Director puro del modo Turno Infinito (MEC-13, T-95).
 */
export class EndlessDirector {
  public lives: number;
  public readonly maxLives: number;
  public elapsedSec = 0;
  private readonly rampSec: number;
  private readonly minIntervalFactor: number;

  constructor(lives: number, rampSec: number, minIntervalFactor: number) {
    this.lives = lives;
    this.maxLives = lives;
    this.rampSec = rampSec;
    this.minIntervalFactor = minIntervalFactor;
  }

  public tick(dt: number): void {
    this.elapsedSec += Math.max(0, dt);
  }

  public loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    return this.lives === 0;
  }

  public getIntervalFactor(): number {
    const ramps = Math.floor(this.elapsedSec / Math.max(1, this.rampSec));
    return Math.max(this.minIntervalFactor, 1 - ramps * 0.1);
  }
}
