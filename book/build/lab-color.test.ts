import { expect, test } from 'vitest';
import { labColor, labDistance } from '#build/lab-color';

const ROUNDED_DIGIT_COUNT = 6;
const red = { blue: 45, green: 38, red: 227 } as const;
const white = { blue: 255, green: 255, red: 255 } as const;

test('converts colors to eight bit Lab exactly like OpenCV', () => {
  expect(labColor(white)).toStrictEqual({ blueYellow: 128, greenRed: 128, lightness: 255 });
  expect(labColor({ blue: 0, green: 0, red: 0 })).toStrictEqual({
    blueYellow: 128,
    greenRed: 128,
    lightness: 0,
  });
  expect(labColor(red)).toStrictEqual({ blueYellow: 173, greenRed: 197, lightness: 126 });
  expect(labColor({ blue: 169, green: 211, red: 254 })).toStrictEqual({
    blueYellow: 155,
    greenRed: 137,
    lightness: 223,
  });
});

test('truncates fractional channels before it converts them', () => {
  expect(labColor({ blue: 45.9, green: 38.99, red: 227.5 })).toStrictEqual(labColor(red));
});

test('measures the Euclidean distance between Lab colors', () => {
  expect(labDistance(red, white).toFixed(ROUNDED_DIGIT_COUNT)).toBe('96.670417');
  expect(labDistance(red, red)).toBe(0);
});
