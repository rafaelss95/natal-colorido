import type { Mask } from '#drawing/sprites/mask.ts';

export enum ContourMode {
  EXTERNAL = 'external',
  TWO_LEVEL = 'two-level',
}

const DIRECTION_MASK = 7;
const LAST_DOUBLED_DIRECTION = 15;
const HALF_TURN_STEPS = 4;
const OUTER_START_DIRECTION = 4;
const VISITED = 2;
const RIGHT_EDGE = -126;
const MARKED_BITS = -2;
const BORDER_IN_PIXELS = 2;
const AREA_HALVES = 2;
const directionSteps = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export function contourArea(points: ReadonlyArray<PixelPoint>): number {
  let doubled = 0;
  let previous = points.at(-1);
  for (const point of points) {
    if (previous != null) {
      doubled += previous.column * point.row - previous.row * point.column;
    }
    previous = point;
  }
  return Math.abs(doubled / AREA_HALVES);
}

export function findContours(mask: Mask, mode: ContourMode): ReadonlyArray<Contour> {
  const scan = createScan(mask);
  const found: FoundContour[] = [];
  for (let row = 1; row < scan.height - 1; row += 1) {
    scanRow({ found, mode, row, scan });
  }
  const holesByParent = new Map<number, Contour[]>();
  for (const contour of found) {
    if (!contour.isHole || contour.parent == null) {
      continue;
    }
    const holes = holesByParent.get(contour.parent) ?? [];
    holes.push(contour.points);
    holesByParent.set(contour.parent, holes);
  }
  const ordered: Contour[] = [];
  for (const [index, contour] of found.entries()) {
    if (contour.isHole) {
      continue;
    }
    ordered.push(...(holesByParent.get(index) ?? []), contour.points);
  }
  return ordered.toReversed();
}

function createScan(mask: Mask): Scan {
  const width = mask.width + BORDER_IN_PIXELS;
  const height = mask.height + BORDER_IN_PIXELS;
  const pixels = new Int8Array(width * height);
  for (let row = 0; row < mask.height; row += 1) {
    for (let column = 0; column < mask.width; column += 1) {
      pixels[(row + 1) * width + column + 1] = mask.pixels[row * mask.width + column] === 0 ? 0 : 1;
    }
  }
  const steps = directionSteps.map(([column, row]) => row * width + column);
  return {
    height,
    owners: new Int32Array(width * height).fill(-1),
    pixels,
    steps: [steps, steps].flat(),
    width,
  };
}

function parentOf(found: ReadonlyArray<FoundContour>, ownerIndex: number): number | null {
  const owner = found[ownerIndex];
  if (owner == null) {
    return null;
  }
  return owner.isHole ? owner.parent : ownerIndex;
}

function scanRow({ found, mode, row, scan }: RowScan): void {
  const { owners, pixels, width } = scan;
  let previous = 0;
  let lastBorder = row * width;
  for (let column = 1; column < width - 1; column += 1) {
    const position = row * width + column;
    const value = pixels[position] ?? 0;
    if (value === previous) {
      continue;
    }
    const isOuter = previous === 0 && value === 1;
    const isHole = !isOuter && value === 0 && previous >= 1;
    if (isHole && (previous & MARKED_BITS) !== 0) {
      lastBorder = position - 1;
    }
    const isSkipped = mode === ContourMode.EXTERNAL && (isHole || (pixels[lastBorder] ?? 0) > 0);
    if ((!isOuter && !isHole) || isSkipped) {
      previous = value;
      lastBorder = (previous & MARKED_BITS) === 0 ? lastBorder : position;
      continue;
    }
    const start = isHole ? position - 1 : position;
    const parent = isHole ? parentOf(found, owners[lastBorder] ?? -1) : null;
    const points = traceBorder({ identifier: found.length, isHole, scan, start });
    found.push({ isHole, parent, points });
    lastBorder = start;
    previous = pixels[position] ?? 0;
  }
}

function traceBorder({ identifier, isHole, scan, start }: BorderTrace): Contour {
  const { owners, pixels, steps, width } = scan;
  const points: PixelPoint[] = [];
  let column = (start % width) - 1;
  let row = Math.floor(start / width) - 1;
  const firstSearchEnd = isHole ? 0 : OUTER_START_DIRECTION;
  let direction = firstSearchEnd;
  let first = start;
  do {
    direction = (direction - 1) & DIRECTION_MASK;
    first = start + (steps[direction] ?? 0);
  } while ((pixels[first] ?? 0) === 0 && direction !== firstSearchEnd);
  if (direction === firstSearchEnd) {
    pixels[start] = RIGHT_EDGE;
    owners[start] = identifier;
    return [{ column, row }];
  }
  let current = start;
  for (;;) {
    const searchEnd = direction;
    let next = current;
    while (direction < LAST_DOUBLED_DIRECTION) {
      direction += 1;
      next = current + (steps[direction] ?? 0);
      if ((pixels[next] ?? 0) !== 0) {
        break;
      }
    }
    direction &= DIRECTION_MASK;
    if (direction >= 1 && direction - 1 < searchEnd) {
      pixels[current] = RIGHT_EDGE;
      owners[current] = identifier;
    } else if (pixels[current] === 1) {
      pixels[current] = VISITED;
      owners[current] = identifier;
    }
    points.push({ column, row });
    const [stepColumn, stepRow] = directionSteps[direction] ?? [0, 0];
    column += stepColumn;
    row += stepRow;
    if (next === start && current === first) {
      return points;
    }
    current = next;
    direction = (direction + HALF_TURN_STEPS) & DIRECTION_MASK;
  }
}

type BorderTrace = { identifier: number; isHole: boolean; scan: Scan; start: number };

export type Contour = ReadonlyArray<PixelPoint>;

type FoundContour = { isHole: boolean; parent: number | null; points: Contour };

export type PixelPoint = { column: number; row: number };

type RowScan = { found: FoundContour[]; mode: ContourMode; row: number; scan: Scan };

type Scan = {
  height: number;
  owners: Int32Array;
  pixels: Int8Array;
  steps: ReadonlyArray<number>;
  width: number;
};
