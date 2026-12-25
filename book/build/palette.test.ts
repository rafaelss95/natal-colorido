import { expect, test } from 'vitest';
import { buildPalette } from '#build/palette';
import { ColorName } from '#source/color-name';

const BLACK_INDEX = 11;
const DARK_BLUE_INDEX = 7;
const blue = { blue: 214, green: 143, red: 61 } as const;
const darkerRed = { blue: 40, green: 34, red: 222 } as const;
const red = { blue: 45, green: 38, red: 227 } as const;
const white = { blue: 255, green: 255, red: 255 } as const;
const distinctColors = [
  { blue: 45, green: 38, red: 227 },
  { blue: 31, green: 137, red: 246 },
  { blue: 42, green: 196, red: 247 },
  { blue: 60, green: 161, red: 54 },
  { blue: 61, green: 92, red: 31 },
  { blue: 163, green: 179, red: 43 },
  { blue: 214, green: 143, red: 61 },
  { blue: 107, green: 62, red: 44 },
  { blue: 201, green: 92, red: 142 },
  { blue: 170, green: 154, red: 245 },
  { blue: 40, green: 84, red: 138 },
  { blue: 64, green: 53, red: 45 },
  { blue: 192, green: 180, red: 170 },
] as const;

test('groups close colors, orders them by hue and names each one', () => {
  const palette = buildPalette([
    { area: 40, color: darkerRed, isBlank: false },
    { area: 90, color: red, isBlank: false },
    { area: 70, color: blue, isBlank: false },
    { area: 500, color: white, isBlank: true },
  ]);
  expect(palette.entries).toStrictEqual([
    { color: '#3d8fd6', name: ColorName.BLUE, number: 1 },
    { color: '#e3262d', name: ColorName.RED, number: 2 },
  ]);
  expect(palette.regionNumbers.map((number) => ({ number }))).toStrictEqual([
    { number: 2 },
    { number: 2 },
    { number: 1 },
    { number: 0 },
  ]);
});

test('merges the closest pair into the larger color until twelve colors remain', () => {
  const palette = buildPalette(
    distinctColors.map((color, index) => ({ area: index + 1, color, isBlank: false })),
  );
  expect(palette.entries).toStrictEqual([
    { color: '#8a5428', name: ColorName.BROWN, number: 1 },
    { color: '#f6891f', name: ColorName.ORANGE, number: 2 },
    { color: '#f7c42a', name: ColorName.YELLOW, number: 3 },
    { color: '#36a13c', name: ColorName.GREEN, number: 4 },
    { color: '#1f5c3d', name: ColorName.DARK_GREEN, number: 5 },
    { color: '#2bb3a3', name: ColorName.TURQUOISE, number: 6 },
    { color: '#3d8fd6', name: ColorName.BLUE, number: 7 },
    { color: '#2d3540', name: ColorName.BLACK, number: 8 },
    { color: '#8e5cc9', name: ColorName.PURPLE, number: 9 },
    { color: '#f59aaa', name: ColorName.PINK, number: 10 },
    { color: '#e3262d', name: ColorName.RED, number: 11 },
    { color: '#aab4c0', name: ColorName.GRAY, number: 12 },
  ]);
  expect({ number: palette.regionNumbers[DARK_BLUE_INDEX] }).toStrictEqual({
    number: palette.regionNumbers[BLACK_INDEX],
  });
});

test('rounds a mean channel half to even when it writes the hex color', () => {
  const palette = buildPalette([
    { area: 1, color: { blue: 44.5, green: 38.5, red: 226.5 }, isBlank: false },
  ]);
  expect(palette.entries).toStrictEqual([{ color: '#e2262c', name: ColorName.RED, number: 1 }]);
});
