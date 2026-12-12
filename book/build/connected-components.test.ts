import { expect, test } from 'vitest';
import { labelComponents } from '#build/connected-components.ts';

function foregroundFromRows(rows: ReadonlyArray<string>): Uint8Array {
  return Uint8Array.from(rows.join(''), (character) => (character === '#' ? 1 : 0));
}

function labelRows(rows: ReadonlyArray<string>): ReadonlyArray<string> {
  const [firstRow = ''] = rows;
  const width = firstRow.length;
  const foreground = foregroundFromRows(rows);
  const { labels } = labelComponents(foreground, width, rows.length);
  return rows.map((row, rowIndex) =>
    Array.from(row, (_character, column) => {
      const label = labels[rowIndex * width + column] ?? 0;
      return label === 0 ? '.' : String(label);
    }).join(''),
  );
}

test('labels four connected components in the raster order of their first pixel', () => {
  expect(labelRows(['..#.', '##..', '..##', '...#'])).toEqual(['..1.', '22..', '..33', '...3']);
});

test('keeps diagonal neighbors apart', () => {
  expect(labelRows(['#.', '.#'])).toEqual(['1.', '.2']);
});

test('reports the area and the bounds of each component', () => {
  const rows = ['.##.', '##..'] as const;
  const [firstRow] = rows;
  const { components } = labelComponents(foregroundFromRows(rows), firstRow.length, rows.length);
  expect(components).toEqual([
    { area: 4, bottomRow: 1, label: 1, leftColumn: 0, rightColumn: 2, topRow: 0 },
  ]);
});
