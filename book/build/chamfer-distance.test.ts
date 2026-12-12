import { expect, test } from 'vitest';
import { chamferDistances } from '#build/chamfer-distance.ts';

const ROUNDED_DIGIT_COUNT = 4;

function distanceRows(rows: ReadonlyArray<string>): ReadonlyArray<string> {
  const [firstRow = ''] = rows;
  const width = firstRow.length;
  const mask = Uint8Array.from(rows.join(''), (character) => (character === '#' ? 1 : 0));
  const distances = chamferDistances(mask, { height: rows.length, width });
  return rows.map((_row, rowIndex) =>
    Array.from(distances.subarray(rowIndex * width, (rowIndex + 1) * width), (distance) =>
      String(Number(distance.toFixed(ROUNDED_DIGIT_COUNT))),
    ).join(' '),
  );
}

test('measures the five by five chamfer distance to the nearest background pixel', () => {
  expect(distanceRows(['.##', '###', '###'])).toEqual(['0 1 2', '1 1.4 2.1969', '2 2.1969 2.8']);
});

test('treats the space outside the image as far away', () => {
  expect(distanceRows(['###'])).toEqual(['Infinity Infinity Infinity']);
});
