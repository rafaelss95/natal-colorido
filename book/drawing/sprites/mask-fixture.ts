import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { PixelPoint } from '#drawing/sprites/contours';
import type { Mask } from '#drawing/sprites/mask';

const FILLED_CELL = '1';

export function maskFromRows(rows: ReadonlyArray<string>): Mask {
  const [firstRow = ''] = rows;
  const pixels = Uint8Array.from(rows.join(''), (cell) => (cell === FILLED_CELL ? 1 : 0));
  return { height: rows.length, pixels, width: firstRow.length };
}

export function maskRows(mask: Mask): ReadonlyArray<string> {
  const rows: string[] = [];
  for (let row = 0; row < mask.height; row += 1) {
    const start = row * mask.width;
    rows.push(mask.pixels.subarray(start, start + mask.width).join(''));
  }
  return rows;
}

export function pointsFromText(text: string): ReadonlyArray<PixelPoint> {
  return text.split(' ').map((pair) => {
    const [column, row] = pair.split(',');
    return { column: numberFrom(column), row: numberFrom(row) };
  });
}

export function pointsText(points: ReadonlyArray<PixelPoint>): string {
  return points.map(({ column, row }) => `${String(column)},${String(row)}`).join(' ');
}
