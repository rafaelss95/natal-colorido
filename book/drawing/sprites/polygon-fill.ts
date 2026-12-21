import type { PixelPoint } from '#drawing/sprites/contours';
import type { Mask } from '#drawing/sprites/mask';
import { itemAt } from '#drawing/kit/list';

const FIXED_POINT_SCALE = 65_536;
const MINIMUM_EDGE_COUNT = 2;
const EDGES_PER_SPAN = 2;

export function fillPolygon(
  width: number,
  height: number,
  vertices: ReadonlyArray<PixelPoint>,
): Mask {
  const canvas = new MaskCanvas(width, height);
  const edges: PolygonEdge[] = [];
  let previous = itemAt(vertices, vertices.length - 1);
  for (const current of vertices) {
    drawLine(canvas, previous, current);
    if (previous.row !== current.row) {
      const isDownward = previous.row < current.row;
      const upper = isDownward ? previous : current;
      const lower = isDownward ? current : previous;
      edges.push({
        bottom: lower.row,
        fixedX: upper.column * FIXED_POINT_SCALE,
        slope: Math.trunc(
          ((current.column - previous.column) * FIXED_POINT_SCALE) / (current.row - previous.row),
        ),
        top: upper.row,
      });
    }
    previous = current;
  }
  fillEdges(canvas, edges);
  return canvas.mask();
}

function compareEdges(one: PolygonEdge, other: PolygonEdge): number {
  if (one.top !== other.top) {
    return one.top - other.top;
  }
  if (one.fixedX !== other.fixedX) {
    return one.fixedX - other.fixedX;
  }
  return one.slope - other.slope;
}

function drawLine(canvas: MaskCanvas, from: PixelPoint, to: PixelPoint): void {
  const isReversed = to.column < from.column;
  const start = isReversed ? to : from;
  const end = isReversed ? from : to;
  let deltaColumn = end.column - start.column;
  let deltaRow = Math.abs(end.row - start.row);
  const rowDirection = end.row < start.row ? -1 : 1;
  const isSteep = deltaRow > deltaColumn;
  if (isSteep) {
    [deltaColumn, deltaRow] = [deltaRow, deltaColumn];
  }
  let error = deltaColumn - (deltaRow + deltaRow);
  let column = start.column;
  let row = start.row;
  for (let step = 0; step <= deltaColumn; step += 1) {
    canvas.set(column, row);
    const isDiagonal = error < 0;
    error += -(deltaRow + deltaRow) + (isDiagonal ? deltaColumn + deltaColumn : 0);
    if (isSteep) {
      row += rowDirection;
      column += isDiagonal ? 1 : 0;
    } else {
      column += 1;
      row += isDiagonal ? rowDirection : 0;
    }
  }
}

function fillEdges(canvas: MaskCanvas, edges: ReadonlyArray<PolygonEdge>): void {
  if (edges.length < MINIMUM_EDGE_COUNT) {
    return;
  }
  const sorted = edges.toSorted(compareEdges);
  const bottom = Math.min(Math.max(...sorted.map((edge) => edge.bottom)), canvas.height);
  let active: PolygonEdge[] = [];
  let nextIndex = 0;
  for (let row = itemAt(sorted, 0).top; row < bottom; row += 1) {
    active = active.filter((edge) => edge.bottom !== row);
    while (nextIndex < sorted.length && itemAt(sorted, nextIndex).top === row) {
      const edge = { ...itemAt(sorted, nextIndex) };
      const insertAt = active.findIndex((activeEdge) => activeEdge.fixedX >= edge.fixedX);
      active.splice(insertAt === -1 ? active.length : insertAt, 0, edge);
      nextIndex += 1;
    }
    for (let index = 0; index + 1 < active.length; index += EDGES_PER_SPAN) {
      const left = itemAt(active, index);
      const right = itemAt(active, index + 1);
      const start = Math.max(Math.ceil(Math.min(left.fixedX, right.fixedX) / FIXED_POINT_SCALE), 0);
      const end = Math.min(
        Math.floor(Math.max(left.fixedX, right.fixedX) / FIXED_POINT_SCALE),
        canvas.width - 1,
      );
      for (let column = start; column <= end; column += 1) {
        canvas.set(column, row);
      }
      left.fixedX += left.slope;
      right.fixedX += right.slope;
    }
    active.sort((one, other) => one.fixedX - other.fixedX);
  }
}

class MaskCanvas {
  readonly #height: number;
  readonly #pixels: Uint8Array;
  readonly #width: number;

  constructor(width: number, height: number) {
    this.#height = height;
    this.#pixels = new Uint8Array(width * height);
    this.#width = width;
  }

  get height(): number {
    return this.#height;
  }

  get width(): number {
    return this.#width;
  }

  mask(): Mask {
    return { height: this.#height, pixels: this.#pixels, width: this.#width };
  }

  set(column: number, row: number): void {
    if (column < 0 || row < 0 || column >= this.#width || row >= this.#height) {
      return;
    }
    this.#pixels[row * this.#width + column] = 1;
  }
}

type PolygonEdge = { bottom: number; fixedX: number; slope: number; top: number };
