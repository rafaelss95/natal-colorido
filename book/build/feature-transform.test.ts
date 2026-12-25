import { expect, test } from 'vitest';
import { nearestFeaturePixels } from '#build/feature-transform';

function nearestRows(rows: ReadonlyArray<string>): ReadonlyArray<string> {
  const [firstRow = ''] = rows;
  const width = firstRow.length;
  const cells = rows.join('');
  const isFeature = Uint8Array.from(cells, (character) => (character === '.' ? 0 : 1));
  const nearest = nearestFeaturePixels(isFeature, { height: rows.length, width });
  return rows.map((_row, rowIndex) =>
    Array.from(nearest.subarray(rowIndex * width, (rowIndex + 1) * width), (pixel) =>
      pixel < 0 ? '?' : cells.charAt(pixel),
    ).join(''),
  );
}

test('points every pixel at its nearest feature pixel', () => {
  expect(nearestRows(['a..', '...', '..b'])).toStrictEqual(['aaa', 'aab', 'abb']);
});

test('breaks a tie toward the feature above and then toward the left', () => {
  expect(nearestRows(['a', '.', 'b'])).toStrictEqual(['a', 'a', 'b']);
  expect(nearestRows(['a.b'])).toStrictEqual(['aab']);
});

test('leaves every pixel unset when there is no feature', () => {
  expect(nearestRows(['..', '..'])).toStrictEqual(['??', '??']);
});
