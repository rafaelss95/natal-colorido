import type { Mask } from '#drawing/sprites/mask';

export enum ContourMode {
  EXTERNAL = 'external',
  TWO_LEVEL = 'two-level',
}

enum BorderKind {
  HOLE = 'hole',
  OUTER = 'outer',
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
  new RowScanner(found, mode, scan).scan(row);
}

function borderKind(previous: number, value: number): BorderKind | null {
  if (previous === 0 && value === 1) {
    return BorderKind.OUTER;
  }
  return value === 0 && previous >= 1 ? BorderKind.HOLE : null;
}

function borderMark(direction: number, searchEnd: number, value: number): number | null {
  if (direction >= 1 && direction - 1 < searchEnd) {
    return RIGHT_EDGE;
  }
  return value === 1 ? VISITED : null;
}

function firstNeighbor({ pixels, steps }: Scan, start: number, searchEnd: number): Neighbor {
  let direction = searchEnd;
  let pixel = start;
  do {
    direction = (direction - 1) & DIRECTION_MASK;
    pixel = start + (steps[direction] ?? 0);
  } while ((pixels[pixel] ?? 0) === 0 && direction !== searchEnd);
  return { direction, pixel };
}

function nextNeighbor({ pixels, steps }: Scan, current: number, direction: number): Neighbor {
  let turned = direction;
  let pixel = current;
  while (turned < LAST_DOUBLED_DIRECTION) {
    turned += 1;
    pixel = current + (steps[turned] ?? 0);
    if ((pixels[pixel] ?? 0) !== 0) {
      break;
    }
  }
  return { direction: turned & DIRECTION_MASK, pixel };
}

function traceBorder({ identifier, isHole, scan, start }: BorderTrace): Contour {
  const { owners, pixels, width } = scan;
  const points: PixelPoint[] = [];
  let column = (start % width) - 1;
  let row = Math.floor(start / width) - 1;
  const firstSearchEnd = isHole ? 0 : OUTER_START_DIRECTION;
  const opening = firstNeighbor(scan, start, firstSearchEnd);
  if (opening.direction === firstSearchEnd) {
    pixels[start] = RIGHT_EDGE;
    owners[start] = identifier;
    return [{ column, row }];
  }
  let { direction } = opening;
  let current = start;
  for (;;) {
    const next = nextNeighbor(scan, current, direction);
    const mark = borderMark(next.direction, direction, pixels[current] ?? 0);
    if (mark != null) {
      pixels[current] = mark;
      owners[current] = identifier;
    }
    points.push({ column, row });
    const [stepColumn, stepRow] = directionSteps[next.direction] ?? [0, 0];
    column += stepColumn;
    row += stepRow;
    if (next.pixel === start && current === opening.pixel) {
      return points;
    }
    current = next.pixel;
    direction = (next.direction + HALF_TURN_STEPS) & DIRECTION_MASK;
  }
}

class RowScanner {
  readonly #found: FoundContour[];
  #lastBorder = 0;
  readonly #mode: ContourMode;
  #previous = 0;
  readonly #scan: Scan;

  constructor(found: FoundContour[], mode: ContourMode, scan: Scan) {
    this.#found = found;
    this.#mode = mode;
    this.#scan = scan;
  }

  scan(row: number): void {
    const { pixels, width } = this.#scan;
    this.#lastBorder = row * width;
    for (let column = 1; column < width - 1; column += 1) {
      const position = row * width + column;
      const value = pixels[position] ?? 0;
      if (value === this.#previous) {
        continue;
      }
      this.#visit(position, value);
    }
  }

  #isSkipped(kind: BorderKind): boolean {
    const isHole = kind === BorderKind.HOLE;
    return (
      this.#mode === ContourMode.EXTERNAL &&
      (isHole || (this.#scan.pixels[this.#lastBorder] ?? 0) > 0)
    );
  }

  #trace(position: number, kind: BorderKind): void {
    const { owners, pixels } = this.#scan;
    const isHole = kind === BorderKind.HOLE;
    const start = isHole ? position - 1 : position;
    const parent = isHole ? parentOf(this.#found, owners[this.#lastBorder] ?? -1) : null;
    const points = traceBorder({ identifier: this.#found.length, isHole, scan: this.#scan, start });
    this.#found.push({ isHole, parent, points });
    this.#lastBorder = start;
    this.#previous = pixels[position] ?? 0;
  }

  #visit(position: number, value: number): void {
    const kind = borderKind(this.#previous, value);
    if (kind === BorderKind.HOLE && (this.#previous & MARKED_BITS) !== 0) {
      this.#lastBorder = position - 1;
    }
    if (kind == null || this.#isSkipped(kind)) {
      this.#previous = value;
      this.#lastBorder = (value & MARKED_BITS) === 0 ? this.#lastBorder : position;
      return;
    }
    this.#trace(position, kind);
  }
}

type BorderTrace = { identifier: number; isHole: boolean; scan: Scan; start: number };

export type Contour = ReadonlyArray<PixelPoint>;

type FoundContour = { isHole: boolean; parent: number | null; points: Contour };

type Neighbor = { direction: number; pixel: number };

export type PixelPoint = { column: number; row: number };

type RowScan = { found: FoundContour[]; mode: ContourMode; row: number; scan: Scan };

type Scan = {
  height: number;
  owners: Int32Array;
  pixels: Int8Array;
  steps: ReadonlyArray<number>;
  width: number;
};
