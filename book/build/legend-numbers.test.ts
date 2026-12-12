import { expect, test } from 'vitest';
import { legendNumbers } from '#build/legend-numbers.ts';
import { bookCopy } from '#source/copy.ts';

const label = { column: 4, isSizeClamped: true, row: 4, size: 10 } as const;
const palette = [
  { color: '#e3262d', name: bookCopy.text.bookColorRed, number: 1 },
  { color: '#36a13c', name: bookCopy.text.bookColorGreen, number: 2 },
  { color: '#3d8fd6', name: bookCopy.text.bookColorBlue, number: 3 },
  { color: '#2d3540', name: bookCopy.text.bookColorBlack, number: 4 },
] as const;

test('numbers only the colors that have a labeled region, one after another', () => {
  const shown = legendNumbers(palette, [
    { label, number: 4 },
    { label: null, number: 1 },
    { label, number: 2 },
    { label, number: 0 },
    { label, number: 4 },
  ]);
  expect(Array.from(shown, ([original, displayed]) => ({ displayed, original }))).toEqual([
    { displayed: 1, original: 2 },
    { displayed: 2, original: 4 },
  ]);
});

test('returns an empty legend when no region has a label', () => {
  expect(legendNumbers(palette, [{ label: null, number: 3 }]).size).toBe(0);
});
