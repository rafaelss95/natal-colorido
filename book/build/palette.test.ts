import { expect, test } from 'vitest';
import { buildPalette } from '#build/palette.ts';
import { bookCopy } from '#source/copy.ts';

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

test('groups close colors, orders them by hue and names them in Portuguese', () => {
  const palette = buildPalette([
    { area: 40, color: darkerRed, isBlank: false },
    { area: 90, color: red, isBlank: false },
    { area: 70, color: blue, isBlank: false },
    { area: 500, color: white, isBlank: true },
  ]);
  expect(palette.entries).toEqual([
    { color: '#3d8fd6', name: bookCopy.text.bookColorBlue, number: 1 },
    { color: '#e3262d', name: bookCopy.text.bookColorRed, number: 2 },
  ]);
  expect(palette.regionNumbers.map((number) => ({ number }))).toEqual([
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
  expect(palette.entries).toEqual([
    { color: '#8a5428', name: bookCopy.text.bookColorBrown, number: 1 },
    { color: '#f6891f', name: bookCopy.text.bookColorOrange, number: 2 },
    { color: '#f7c42a', name: bookCopy.text.bookColorYellow, number: 3 },
    { color: '#36a13c', name: bookCopy.text.bookColorGreen, number: 4 },
    { color: '#1f5c3d', name: bookCopy.text.bookColorDarkGreen, number: 5 },
    { color: '#2bb3a3', name: bookCopy.text.bookColorTurquoise, number: 6 },
    { color: '#3d8fd6', name: bookCopy.text.bookColorBlue, number: 7 },
    { color: '#2d3540', name: bookCopy.text.bookColorBlack, number: 8 },
    { color: '#8e5cc9', name: bookCopy.text.bookColorPurple, number: 9 },
    { color: '#f59aaa', name: bookCopy.text.bookColorPink, number: 10 },
    { color: '#e3262d', name: bookCopy.text.bookColorRed, number: 11 },
    { color: '#aab4c0', name: bookCopy.text.bookColorGray, number: 12 },
  ]);
  expect({ number: palette.regionNumbers[DARK_BLUE_INDEX] }).toEqual({
    number: palette.regionNumbers[BLACK_INDEX],
  });
});

test('rounds a mean channel half to even when it writes the hex color', () => {
  const palette = buildPalette([
    { area: 1, color: { blue: 44.5, green: 38.5, red: 226.5 }, isBlank: false },
  ]);
  expect(palette.entries).toEqual([
    { color: '#e2262c', name: bookCopy.text.bookColorRed, number: 1 },
  ]);
});
