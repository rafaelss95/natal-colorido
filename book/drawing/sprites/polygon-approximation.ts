import type { Contour, PixelPoint } from '#drawing/sprites/contours';
import { itemAt } from '#drawing/kit/list';

const FARTHEST_SEARCH_PASS_COUNT = 3;
const CLEANUP_TOLERANCE_SHARE = 0.5;
const MINIMUM_POLYGON_POINT_COUNT = 2;

export function approximatePolygon(contourPoints: Contour, epsilon: number): Contour {
  const count = contourPoints.length;
  if (count === 0) {
    return [];
  }
  const squaredEpsilon = epsilon * epsilon;
  const kept = simplifiedPoints(contourPoints, squaredEpsilon);
  return cleanedPoints(kept, squaredEpsilon);
}

function cleanedPoints(kept: ReadonlyArray<PixelPoint>, squaredEpsilon: number): Contour {
  const points = [...kept];
  const count = points.length;
  let keptCount = count;
  let position = count - 1;
  let start = itemAt(points, position);
  position = (position + 1) % count;
  let writePosition = position;
  let middle = itemAt(points, position);
  position = (position + 1) % count;
  for (let index = 0; index < count && keptCount > MINIMUM_POLYGON_POINT_COUNT; index += 1) {
    const end = itemAt(points, position);
    position = (position + 1) % count;
    const deltaColumn = end.column - start.column;
    const deltaRow = end.row - start.row;
    const distance = Math.abs(
      (middle.column - start.column) * deltaRow - (middle.row - start.row) * deltaColumn,
    );
    const innerProduct =
      (middle.column - start.column) * (end.column - middle.column) +
      (middle.row - start.row) * (end.row - middle.row);
    const isRedundant =
      distance * distance <=
        CLEANUP_TOLERANCE_SHARE *
          squaredEpsilon *
          (deltaColumn * deltaColumn + deltaRow * deltaRow) &&
      (deltaColumn !== 0 || deltaRow !== 0) &&
      innerProduct >= 0;
    if (isRedundant) {
      keptCount -= 1;
      start = end;
      points[writePosition] = end;
      writePosition = (writePosition + 1) % count;
      middle = itemAt(points, position);
      position = (position + 1) % count;
      index += 1;
      continue;
    }
    start = middle;
    points[writePosition] = middle;
    writePosition = (writePosition + 1) % count;
    middle = end;
  }
  return points.slice(0, keptCount);
}

function farthestSplit(contourPoints: Contour, squaredEpsilon: number): FarthestSplit {
  const count = contourPoints.length;
  let position = 0;
  let farthestOffset = 0;
  let isWithinEpsilon = false;
  let start = itemAt(contourPoints, 0);
  for (let pass = 0; pass < FARTHEST_SEARCH_PASS_COUNT; pass += 1) {
    let farthestDistance = 0;
    position = (position + farthestOffset) % count;
    start = itemAt(contourPoints, position);
    position = (position + 1) % count;
    for (let offset = 1; offset < count; offset += 1) {
      const point = itemAt(contourPoints, position);
      position = (position + 1) % count;
      const deltaColumn = point.column - start.column;
      const deltaRow = point.row - start.row;
      const distance = deltaColumn * deltaColumn + deltaRow * deltaRow;
      if (distance > farthestDistance) {
        farthestDistance = distance;
        farthestOffset = offset;
      }
    }
    isWithinEpsilon = farthestDistance <= squaredEpsilon;
  }
  return { farthestOffset, isWithinEpsilon, position, start };
}

function simplifiedPoints(
  contourPoints: Contour,
  squaredEpsilon: number,
): ReadonlyArray<PixelPoint> {
  const count = contourPoints.length;
  const kept: PixelPoint[] = [];
  const stack: SliceRange[] = [];
  const { farthestOffset, isWithinEpsilon, position, start } = farthestSplit(
    contourPoints,
    squaredEpsilon,
  );
  if (isWithinEpsilon) {
    kept.push(start);
  } else {
    const sliceStart = position % count;
    const sliceEnd = (farthestOffset + sliceStart) % count;
    stack.push({ end: sliceStart, start: sliceEnd }, { end: sliceEnd, start: sliceStart });
  }
  while (stack.length > 0) {
    const slice = stack.pop() ?? { end: 0, start: 0 };
    const end = itemAt(contourPoints, slice.end);
    let cursor = slice.start;
    const first = itemAt(contourPoints, cursor);
    cursor = (cursor + 1) % count;
    if (cursor === slice.end) {
      kept.push(first);
      continue;
    }
    const chord = { end, start: first };
    let farthestDistance = 0;
    let splitAt = slice.start;
    while (cursor !== slice.end) {
      const distance = scaledSegmentDistance(itemAt(contourPoints, cursor), chord);
      cursor = (cursor + 1) % count;
      if (distance > farthestDistance) {
        farthestDistance = distance;
        splitAt = (cursor + count - 1) % count;
      }
    }
    if (!(farthestDistance > squaredEpsilon * squaredLength(first, end))) {
      kept.push(first);
      continue;
    }
    stack.push({ end: slice.end, start: splitAt }, { end: splitAt, start: slice.start });
  }
  return kept;
}

function scaledSegmentDistance(point: PixelPoint, { end, start }: Chord): number {
  const deltaColumn = end.column - start.column;
  const deltaRow = end.row - start.row;
  const length = squaredLength(start, end);
  const projection =
    (point.column - start.column) * deltaColumn + (point.row - start.row) * deltaRow;
  if (projection < 0) {
    return squaredLength(start, point) * length;
  } else if (projection > length) {
    return squaredLength(end, point) * length;
  }
  const cross = (point.row - start.row) * deltaColumn - (point.column - start.column) * deltaRow;
  return cross * cross;
}

function squaredLength(from: PixelPoint, to: PixelPoint): number {
  const deltaColumn = to.column - from.column;
  const deltaRow = to.row - from.row;
  return deltaColumn * deltaColumn + deltaRow * deltaRow;
}

type Chord = { end: PixelPoint; start: PixelPoint };

type FarthestSplit = {
  farthestOffset: number;
  isWithinEpsilon: boolean;
  position: number;
  start: PixelPoint;
};

type SliceRange = { end: number; start: number };
