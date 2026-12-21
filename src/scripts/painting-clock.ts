export class PaintingClock {
  #since = Date.now();
  #spentInMilliseconds: number;

  constructor(spentInMilliseconds: number) {
    this.#spentInMilliseconds = spentInMilliseconds;
  }

  get spentInMilliseconds(): number {
    return this.#spentInMilliseconds;
  }

  countUntil(now: number): number {
    this.#spentInMilliseconds += now - this.#since;
    this.#since = now;
    return this.#spentInMilliseconds;
  }
}
