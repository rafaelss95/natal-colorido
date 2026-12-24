import { assert, expect, test } from 'vitest';
import { labelComponents } from '#build/connected-components';
import { placeLabel } from '#build/label-placement';
import { maskFromRows } from '#drawing/sprites/mask-fixture';

const EDGE_REGION_HEIGHT_IN_PIXELS = 21;
const EDGE_REGION_WIDTH_IN_PIXELS = 40;
const LARGE_SQUARE_SIDE_LENGTH = 61;
const MEDIUM_SQUARE_SIDE_LENGTH = 21;
const SMALL_SQUARE_SIDE_LENGTH = 13;
const SQUARE_MARGIN_IN_PIXELS = 1;
const THIN_SQUARE_SIDE_LENGTH = 9;

function placedLabel(rows: ReadonlyArray<string>): ReturnType<typeof placeLabel> {
  const mask = maskFromRows(rows);
  const { components, labels } = labelComponents(mask.pixels, mask.width, mask.height);
  const [component] = components;
  assert.isDefined(component);
  return placeLabel(labels, mask, component);
}

function squareRows(sideLength: number): ReadonlyArray<string> {
  const empty = '0'.repeat(sideLength + SQUARE_MARGIN_IN_PIXELS + SQUARE_MARGIN_IN_PIXELS);
  const filled = `${'0'.repeat(SQUARE_MARGIN_IN_PIXELS)}${'1'.repeat(sideLength)}${'0'.repeat(SQUARE_MARGIN_IN_PIXELS)}`;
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

test('keeps the label away from the edge of the image', () => {
  const rows = Array.from(
    { length: EDGE_REGION_HEIGHT_IN_PIXELS },
    () => `${'1'.repeat(EDGE_REGION_WIDTH_IN_PIXELS)}0`,
  );
  expect(placedLabel(rows)).toMatchObject({ column: 10, row: 10 });
});
