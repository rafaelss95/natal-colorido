import type { GridSize } from '#build/raster-image';
import { dilate, inverse } from '#drawing/sprites/mask';

export function dilateTowardBottomRight(mask: Uint8Array, { height, width }: GridSize): Uint8Array {
  const dilated = new Uint8Array(mask.length);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const pixel = row * width + column;
      dilated[pixel] = isNearMark(mask, { column, row, width }) ? 1 : 0;
    }
  }
  return dilated;
}

export function erodeSquare(
  mask: Uint8Array,
  { height, width }: GridSize,
  radius: number,
): Uint8Array {
  const side = radius + 1 + radius;
  const square = { cells: new Uint8Array(side * side).fill(1), size: side };
  return inverse(dilate(inverse({ height, pixels: mask, width }), square)).pixels;
}

function isNearMark(mask: Uint8Array, { column, row, width }: GridPlace): boolean {
  const pixel = row * width + column;
  if (mask[pixel] !== 0 || (column > 0 && mask[pixel - 1] !== 0)) {
    return true;
  }
  return row > 0 && (mask[pixel - width] !== 0 || (column > 0 && mask[pixel - width - 1] !== 0));
}

type GridPlace = { column: number; row: number; width: number };
