import { expect, test } from 'vitest';
import { roundHalfToEven, roundToTenths } from '#build/python-number.ts';

test('rounds halves to the even neighbor like Python', () => {
  const values = ['0.5', '1.5', '2.5', '2.4', '2.6'] as const;
  expect(values.map((value) => String(roundHalfToEven(Number(value))))).toEqual([
    '0',
    '2',
    '2',
    '2',
    '3',
  ]);
});

test('rounds exact tenth ties to the even tenth and everything else to the nearest', () => {
  const values = ['12.25', '12.75', '11.55', '26.849', '29.96'] as const;
  expect(values.map((value) => String(roundToTenths(Number(value))))).toEqual([
    '12.2',
    '12.8',
    '11.6',
    '26.8',
    '30',
  ]);
});
