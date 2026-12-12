import { expect, test } from 'vitest';
import { dilateTowardBottomRight, erodeSquare } from '#build/morphology.ts';

function maskFromRows(rows: ReadonlyArray<string>): Uint8Array {
  return Uint8Array.from(rows.join(''), (character) => (character === '#' ? 1 : 0));
}

function rowsFromMask(mask: Uint8Array, width: number): ReadonlyArray<string> {
  const rows: string[] = [];
  for (let start = 0; start < mask.length; start += width) {
    rows.push(
      Array.from(mask.subarray(start, start + width), (value) => (value === 0 ? '.' : '#')).join(
        '',
      ),
    );
  }
  return rows;
}

test('dilates a pixel toward the right and the bottom like a two by two kernel', () => {
  const rows = ['...', '.#.', '...'];
  const size = { height: rows.length, width: rows.length };
  const dilated = dilateTowardBottomRight(maskFromRows(rows), size);
  expect(rowsFromMask(dilated, size.width)).toEqual(['...', '.##', '.##']);
});

test('erodes with a square and keeps the image border', () => {
  const rows = ['#####', '#####', '##.##', '#####', '#####'];
  const size = { height: rows.length, width: rows.length };
  const eroded = erodeSquare(maskFromRows(rows), size, 1);
  expect(rowsFromMask(eroded, size.width)).toEqual(['#####', '#...#', '#...#', '#...#', '#####']);
});
