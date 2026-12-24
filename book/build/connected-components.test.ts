import { expect, test } from 'vitest';
import { labelComponents } from '#build/connected-components';
import { maskFromRows, maskRows } from '#drawing/sprites/mask-fixture';

function labelRows(rows: ReadonlyArray<string>): ReadonlyArray<string> {
  const mask = maskFromRows(rows);
  const { labels } = labelComponents(mask.pixels, mask.width, mask.height);
  return maskRows({ ...mask, pixels: Uint8Array.from(labels) });
}

test('labels four connected components in the raster order of their first pixel', () => {
  expect(labelRows(['0010', '1100', '0011', '0001'])).toEqual(['0010', '2200', '0033', '0003']);
});

test('keeps diagonal neighbors apart', () => {
  expect(labelRows(['10', '01'])).toEqual(['10', '02']);
});

test('reports the area and the bounds of each component', () => {
  const { height, pixels, width } = maskFromRows(['0110', '1100']);
  const { components } = labelComponents(pixels, width, height);
  expect(components).toEqual([
    { area: 4, bottomRow: 1, label: 1, leftColumn: 0, rightColumn: 2, topRow: 0 },
  ]);
});
