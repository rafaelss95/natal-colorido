export class StuckPressError extends Error {
  constructor(checkCount: number) {
    super(`A tapped element stayed pressed over ${String(checkCount)} checks.`);
    this.name = 'StuckPressError';
  }
}
