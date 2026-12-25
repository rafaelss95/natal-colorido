import { expect, test } from 'vitest';
import { ColorName } from '#source/color-name';
import { shownColorNumbers } from '#source/drawing-data';

const label = { column: 4, row: 4, size: 10 } as const;
const palette = [
  { color: '#e3262d', name: ColorName.RED, number: 1 },
  { color: '#36a13c', name: ColorName.GREEN, number: 2 },
  { color: '#3d8fd6', name: ColorName.BLUE, number: 3 },
  { color: '#2d3540', name: ColorName.BLACK, number: 4 },
] as const;

test('numbers only the colors that have a labeled region, one after another', () => {
  const shown = shownColorNumbers(palette, [
    { label, number: 4 },
    { label: null, number: 1 },
    { label, number: 2 },
    { label, number: 0 },
    { label, number: 4 },
  ]);
  expect(Array.from(shown, ([original, displayed]) => ({ displayed, original }))).toStrictEqual([
    { displayed: 1, original: 2 },
    { displayed: 2, original: 4 },
  ]);
});

test('shows no color when no region has a label', () => {
  expect(shownColorNumbers(palette, [{ label: null, number: 3 }]).size).toBe(0);
});
