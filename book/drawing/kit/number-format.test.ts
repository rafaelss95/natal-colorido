import { expect, test } from 'vitest';
import { formatFixed, roundToDigits } from '#drawing/kit/number-format.ts';

const formatCases = [
  { digitCount: 1, expected: '0.2', value: 0.25 },
  { digitCount: 1, expected: '0.8', value: 0.75 },
  { digitCount: 1, expected: '1.2', value: 1.25 },
  { digitCount: 1, expected: '-0.2', value: -0.25 },
  { digitCount: 1, expected: '-0.0', value: -0.04 },
  { digitCount: 2, expected: '2.67', value: 2.675 },
  { digitCount: 2, expected: '0.12', value: 0.125 },
  { digitCount: 0, expected: '2', value: 2.5 },
  { digitCount: 0, expected: '4', value: 3.5 },
] as const;
const roundCases = [
  { digitCount: 2, expected: 5.67, value: 5.665 },
  { digitCount: 2, expected: 0.12, value: 0.125 },
  { digitCount: 0, expected: 1334, value: 1333.5 },
] as const;

test.each(formatCases)(
  'formatFixed writes $value with $digitCount digits as $expected',
  (fixture) => {
    expect(formatFixed(fixture.value, fixture.digitCount)).toBe(fixture.expected);
  },
);

test.each(roundCases)('roundToDigits rounds $value to $expected', (fixture) => {
  expect(roundToDigits(fixture.value, fixture.digitCount)).toBe(fixture.expected);
});
