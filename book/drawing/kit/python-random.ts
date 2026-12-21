import { itemAt } from '#drawing/kit/list';

const STATE_LENGTH = 624;
const MIDDLE_WORD_POSITION = 397;
const TWIST_MATRIX = 2_567_483_615;
const UPPER_BIT_MASK = 2_147_483_648;
const LOWER_BITS_MASK = 2_147_483_647;
const INITIAL_MULTIPLIER = 1_812_433_253;
const ARRAY_SEED = 19_650_218;
const ARRAY_FIRST_MULTIPLIER = 1_664_525;
const ARRAY_SECOND_MULTIPLIER = 1_566_083_941;
const SEED_SHIFT_IN_BITS = 30;
const TEMPER_FIRST_SHIFT_IN_BITS = 11;
const TEMPER_SECOND_SHIFT_IN_BITS = 7;
const TEMPER_SECOND_MASK = 2_636_928_640;
const TEMPER_THIRD_SHIFT_IN_BITS = 15;
const TEMPER_THIRD_MASK = 4_022_730_752;
const TEMPER_FOURTH_SHIFT_IN_BITS = 18;
const WORD_LENGTH_IN_BITS = 32;
const HIGH_PART_SHIFT_IN_BITS = 5;
const LOW_PART_SHIFT_IN_BITS = 6;
const HIGH_PART_SCALE = 67_108_864;
const MANTISSA_SCALE = Number.MAX_SAFE_INTEGER + 1;

export class PythonRandom {
  readonly #state = new Uint32Array(STATE_LENGTH);
  #position = STATE_LENGTH + 1;

  constructor(seed: number) {
    this.#seedFromArray([Math.abs(seed) >>> 0]);
  }

  choice<T>(items: ReadonlyArray<T>): T {
    if (items.length === 0) {
      throw new RangeError('A choice needs at least one item.');
    }
    return itemAt(items, this.#below(items.length));
  }

  integerBetween(lowest: number, highest: number): number {
    return lowest + this.#below(highest - lowest + 1);
  }

  random(): number {
    const high = this.#nextWord() >>> HIGH_PART_SHIFT_IN_BITS;
    const low = this.#nextWord() >>> LOW_PART_SHIFT_IN_BITS;
    return (high * HIGH_PART_SCALE + low) * (1 / MANTISSA_SCALE);
  }

  uniform(lowest: number, highest: number): number {
    return lowest + (highest - lowest) * this.random();
  }

  #below(limit: number): number {
    const bitCount = WORD_LENGTH_IN_BITS - Math.clz32(limit);
    let candidate = this.#bits(bitCount);
    while (candidate >= limit) {
      candidate = this.#bits(bitCount);
    }
    return candidate;
  }

  #bits(bitCount: number): number {
    return this.#nextWord() >>> (WORD_LENGTH_IN_BITS - bitCount);
  }

  #nextWord(): number {
    if (this.#position >= STATE_LENGTH) {
      this.#twist();
    }
    let word = this.#word(this.#position);
    this.#position += 1;
    word ^= word >>> TEMPER_FIRST_SHIFT_IN_BITS;
    word ^= (word << TEMPER_SECOND_SHIFT_IN_BITS) & TEMPER_SECOND_MASK;
    word ^= (word << TEMPER_THIRD_SHIFT_IN_BITS) & TEMPER_THIRD_MASK;
    word ^= word >>> TEMPER_FOURTH_SHIFT_IN_BITS;
    return word >>> 0;
  }

  #seedFromArray(key: ReadonlyArray<number>): void {
    this.#seedFromWord(ARRAY_SEED);
    let stateIndex = 1;
    let keyIndex = 0;
    for (let step = Math.max(STATE_LENGTH, key.length); step > 0; step -= 1) {
      const previous = this.#word(stateIndex - 1);
      const mixed = Math.imul(previous ^ (previous >>> SEED_SHIFT_IN_BITS), ARRAY_FIRST_MULTIPLIER);
      this.#state[stateIndex] = (this.#word(stateIndex) ^ mixed) + (key[keyIndex] ?? 0) + keyIndex;
      stateIndex += 1;
      keyIndex += 1;
      if (stateIndex >= STATE_LENGTH) {
        this.#state[0] = this.#word(STATE_LENGTH - 1);
        stateIndex = 1;
      }
      if (keyIndex >= key.length) {
        keyIndex = 0;
      }
    }
    for (let step = STATE_LENGTH - 1; step > 0; step -= 1) {
      const previous = this.#word(stateIndex - 1);
      const mixed = Math.imul(
        previous ^ (previous >>> SEED_SHIFT_IN_BITS),
        ARRAY_SECOND_MULTIPLIER,
      );
      this.#state[stateIndex] = (this.#word(stateIndex) ^ mixed) - stateIndex;
      stateIndex += 1;
      if (stateIndex >= STATE_LENGTH) {
        this.#state[0] = this.#word(STATE_LENGTH - 1);
        stateIndex = 1;
      }
    }
    this.#state[0] = UPPER_BIT_MASK;
    this.#position = STATE_LENGTH;
  }

  #seedFromWord(seed: number): void {
    this.#state[0] = seed;
    for (let index = 1; index < STATE_LENGTH; index += 1) {
      const previous = this.#word(index - 1);
      this.#state[index] =
        Math.imul(INITIAL_MULTIPLIER, previous ^ (previous >>> SEED_SHIFT_IN_BITS)) + index;
    }
  }

  #twist(): void {
    for (let index = 0; index < STATE_LENGTH; index += 1) {
      const combined =
        (this.#word(index) & UPPER_BIT_MASK) |
        (this.#word((index + 1) % STATE_LENGTH) & LOWER_BITS_MASK);
      const shifted = combined >>> 1;
      const twisted = (combined & 1) === 0 ? shifted : shifted ^ TWIST_MATRIX;
      this.#state[index] = this.#word((index + MIDDLE_WORD_POSITION) % STATE_LENGTH) ^ twisted;
    }
    this.#position = 0;
  }

  #word(index: number): number {
    return this.#state[index] ?? 0;
  }
}
