import { expect, test } from 'vitest';
import { chamferDistances } from '#build/chamfer-distance';
import { maskFromRows } from '#drawing/sprites/mask-fixture';

const ROUNDED_DIGIT_COUNT = 4;

function distanceRows(rows: ReadonlyArray<string>): ReadonlyArray<string> {
  const mask = maskFromRows(rows);
  const distances = chamferDistances(mask.pixels, mask);
  return rows.map((_row, rowIndex) =>
    Array.from(distances.subarray(rowIndex * mask.width, (rowIndex + 1) * mask.width), (distance) =>
      String(Number(distance.toFixed(ROUNDED_DIGIT_COUNT))),
    ).join(' '),
  );
}

test('measures the five by five chamfer distance to the nearest background pixel', () => {
  expect(distanceRows(['011', '111', '111'])).toStrictEqual([
    '0 1 2',
    '1 1.4 2.1969',
    '2 2.1969 2.8',
  ]);
});

test('treats the space outside the image as far away', () => {
  expect(distanceRows(['111'])).toStrictEqual(['Infinity Infinity Infinity']);
});
