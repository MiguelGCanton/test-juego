/**
 * Rastreador puro de racha/combo por altas seguidas (MEC-12, T-90).
 */
export class ComboTracker {
  private readonly windowSec: number;
  private readonly steps: readonly number[];
  public stepIndex = 0;
  public remainingSec = 0;

  constructor(windowSec: number, steps: readonly number[]) {
    this.windowSec = windowSec;
    this.steps = steps.length > 0 ? steps : [1];
  }

  public get multiplier(): number {
    return this.steps[Math.min(this.stepIndex, this.steps.length - 1)] ?? 1;
  }

  public registerDischarge(): number {
    const mult = this.multiplier;
    this.stepIndex = Math.min(this.steps.length - 1, this.stepIndex + 1);
    this.remainingSec = this.windowSec;
    return mult;
  }

  public reset(): void {
    this.stepIndex = 0;
    this.remainingSec = 0;
  }

  public tick(dt: number): void {
    if (this.remainingSec <= 0) return;
    this.remainingSec = Math.max(0, this.remainingSec - Math.max(0, dt));
    if (this.remainingSec === 0) {
      this.stepIndex = 0;
    }
  }
}
