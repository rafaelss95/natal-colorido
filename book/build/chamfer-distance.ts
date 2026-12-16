import type { GridSize } from '#build/connected-components';

const BORDER_IN_PIXELS = 2;
const BORDER_SIDE_COUNT = 2;
const DIAGONAL_STEP_DISTANCE_IN_PIXELS = 1.4;
const KNIGHT_STEP_DISTANCE_IN_PIXELS = 2.1969;
const DIAGONAL_WEIGHT = Math.fround(DIAGONAL_STEP_DISTANCE_IN_PIXELS);
const KNIGHT_WEIGHT = Math.fround(KNIGHT_STEP_DISTANCE_IN_PIXELS);
const forwardSteps = [
  { columnOffset: -1, rowOffset: -2, weight: KNIGHT_WEIGHT },
  { columnOffset: 1, rowOffset: -2, weight: KNIGHT_WEIGHT },
  { columnOffset: -2, rowOffset: -1, weight: KNIGHT_WEIGHT },
  { columnOffset: -1, rowOffset: -1, weight: DIAGONAL_WEIGHT },
  { columnOffset: 0, rowOffset: -1, weight: 1 },
  { columnOffset: 1, rowOffset: -1, weight: DIAGONAL_WEIGHT },
  { columnOffset: 2, rowOffset: -1, weight: KNIGHT_WEIGHT },
  { columnOffset: -1, rowOffset: 0, weight: 1 },
] as const;

export function chamferDistances(mask: Uint8Array, { height, width }: GridSize): Float32Array {
  const paddedWidth = width + BORDER_IN_PIXELS * BORDER_SIDE_COUNT;
  const padded = new Float32Array(
    paddedWidth * (height + BORDER_IN_PIXELS * BORDER_SIDE_COUNT),
  ).fill(Infinity);
  const forwardOffsets = forwardSteps.map(({ columnOffset, rowOffset, weight }) => ({
    offset: rowOffset * paddedWidth + columnOffset,
    weight,
  }));
  const paddedPixel = (column: number, row: number): number =>
    (row + BORDER_IN_PIXELS) * paddedWidth + column + BORDER_IN_PIXELS;
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const pixel = paddedPixel(column, row);
      padded[pixel] =
        mask[row * width + column] === 0 ? 0 : nearestStep(padded, pixel, forwardOffsets, 1);
    }
  }
  const distances = new Float32Array(width * height);
  for (let row = height - 1; row >= 0; row -= 1) {
    for (let column = width - 1; column >= 0; column -= 1) {
      const pixel = paddedPixel(column, row);
      const distance = Math.min(
        padded[pixel] ?? Infinity,
        nearestStep(padded, pixel, forwardOffsets, -1),
      );
      padded[pixel] = distance;
      distances[row * width + column] = distance;
    }
  }
  return distances;
}

function nearestStep(
  padded: Float32Array,
  pixel: number,
  offsets: ReadonlyArray<WeightedOffset>,
  direction: number,
): number {
  let nearest = Infinity;
  for (const { offset, weight } of offsets) {
    nearest = Math.min(nearest, Math.fround((padded[pixel + direction * offset] ?? 0) + weight));
  }
  return nearest;
}

type WeightedOffset = { offset: number; weight: number };
