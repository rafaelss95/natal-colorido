import { expect, test } from 'vitest';
import { labelComponents } from '#build/connected-components.ts';
import { placeLabel } from '#build/label-placement.ts';

const LARGE_SQUARE_SIDE_LENGTH = 61;
const MEDIUM_SQUARE_SIDE_LENGTH = 21;
const SMALL_SQUARE_SIDE_LENGTH = 13;
const SQUARE_MARGIN_IN_PIXELS = 1;
const THIN_SQUARE_SIDE_LENGTH = 9;

function placedLabel(rows: ReadonlyArray<string>): ReturnType<typeof placeLabel> {
  const [firstRow = ''] = rows;
  const width = firstRow.length;
  const size = { height: rows.length, width };
  const foreground = Uint8Array.from(rows.join(''), (character) => (character === '#' ? 1 : 0));
  const { components, labels } = labelComponents(foreground, width, rows.length);
  const [component] = components;
  if (component == null) {
    throw new Error('The test grid has no region');
  }
  return placeLabel(labels, size, component);
}

function squareRows(sideLength: number): ReadonlyArray<string> {
  const empty = '.'.repeat(sideLength + SQUARE_MARGIN_IN_PIXELS + SQUARE_MARGIN_IN_PIXELS);
  const filled = `${'.'.repeat(SQUARE_MARGIN_IN_PIXELS)}${'#'.repeat(sideLength)}${'.'.repeat(SQUARE_MARGIN_IN_PIXELS)}`;
  return [
    Array.from({ length: SQUARE_MARGIN_IN_PIXELS }, () => empty),
    Array.from({ length: sideLength }, () => filled),
    Array.from({ length: SQUARE_MARGIN_IN_PIXELS }, () => empty),
  ].flat();
}

test('puts the label at the deepest point of the region with a size from its depth', () => {
  expect(placedLabel(squareRows(MEDIUM_SQUARE_SIDE_LENGTH))).toEqual({
    column: 11,
    isSizeClamped: false,
    row: 11,
    size: 11.6,
  });
});

test('clamps the label size between ten and thirty pixels', () => {
  expect(placedLabel(squareRows(SMALL_SQUARE_SIDE_LENGTH))).toEqual({
    column: 7,
    isSizeClamped: true,
    row: 7,
    size: 10,
  });
  expect(placedLabel(squareRows(LARGE_SQUARE_SIDE_LENGTH))).toEqual({
    column: 31,
    isSizeClamped: true,
    row: 31,
    size: 30,
  });
});

test('leaves a thin region without a label', () => {
  expect(placedLabel(squareRows(THIN_SQUARE_SIDE_LENGTH))).toBeNull();
});
