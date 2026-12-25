import { expect, test } from 'vitest';
import { PythonRandom } from '#drawing/kit/python-random';

const SEQUENCE_SEED = 5;
const MIXED_SEED = 0;
const CHOICE_SEED = 211;
const PICK_COUNT = 5;
const sequence = {
  first: 0.6229016948897019,
  second: 0.7417869892607294,
  third: 0.7951935655656966,
} as const;
const mixed = {
  highest: 99,
  integer: 5,
  random: 0.8444218515250481,
  uniform: 4.12727044704484,
  uniformHighest: 8,
  uniformLowest: -8,
} as const;
const evenNames = ['ten', 'twelve', 'fourteen', 'sixteen'] as const;
const smallNames = ['five', 'six', 'seven'] as const;

test('random follows the Python Mersenne Twister sequence', () => {
  const generator = new PythonRandom(SEQUENCE_SEED);
  expect({
    first: generator.random(),
    second: generator.random(),
    third: generator.random(),
  }).toStrictEqual(sequence);
});

test('uniform, choice and integerBetween consume the sequence like Python', () => {
  const generator = new PythonRandom(MIXED_SEED);
  expect(generator.random()).toBe(mixed.random);
  expect(generator.uniform(mixed.uniformLowest, mixed.uniformHighest)).toBe(mixed.uniform);
  expect(generator.choice(evenNames)).toBe('sixteen');
  expect(generator.integerBetween(0, mixed.highest)).toBe(mixed.integer);
});

test('choice draws with rejection sampling like Python', () => {
  const generator = new PythonRandom(CHOICE_SEED);
  const picks = Array.from({ length: PICK_COUNT }, () => generator.choice(smallNames));
  expect(picks).toStrictEqual(['seven', 'six', 'seven', 'five', 'five']);
});

test('choice rejects an empty list', () => {
  expect(() => new PythonRandom(SEQUENCE_SEED).choice([])).toThrow(RangeError);
});
