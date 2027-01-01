import type { GridSize } from '#build/raster-image';

const HIDDEN_CHECK_POINT_COUNT = 2;

export function nearestFeaturePixels(isFeature: Uint8Array, size: GridSize): Int32Array {
  const featureRows = nearestRowsInColumns(isFeature, size);
  const nearest = new Int32Array(size.width * size.height).fill(-1);
  for (let row = 0; row < size.height; row += 1) {
    const line = { featureRows, row, width: size.width };
    const envelopeColumns = envelopeOf(line);
    const last = envelopeColumns.length - 1;
    if (last < 0) {
      continue;
    }
    let position = 0;
    for (let column = 0; column < size.width; column += 1) {
      position = closestPosition(
        (candidate) => columnDistance(line, envelopeColumns[candidate] ?? 0, column),
        last,
        position,
      );
      const featureColumn = envelopeColumns[position] ?? 0;
      nearest[row * size.width + column] =
        (featureRows[row * size.width + featureColumn] ?? 0) * size.width + featureColumn;
    }
  }
  return nearest;
}

function columnDistance(line: FeatureLine, featureColumn: number, column: number): number {
  return rowDistance(line, featureColumn) + (featureColumn - column) * (featureColumn - column);
}

function envelopeOf(line: FeatureLine): ReadonlyArray<number> {
  const envelopeColumns: number[] = [];
  for (let column = 0; column < line.width; column += 1) {
    if ((line.featureRows[line.row * line.width + column] ?? -1) < 0) {
      continue;
    }
    while (
      envelopeColumns.length >= HIDDEN_CHECK_POINT_COUNT &&
      isHidden(
        line,
        envelopeColumns.at(-HIDDEN_CHECK_POINT_COUNT) ?? 0,
        envelopeColumns.at(-1) ?? 0,
        column,
      )
    ) {
      envelopeColumns.pop();
    }
    envelopeColumns.push(column);
  }
  return envelopeColumns;
}

function closestPosition(
  distanceTo: (position: number) => number,
  last: number,
  start: number,
): number {
  let closest = start;
  while (closest < last && distanceTo(closest) > distanceTo(closest + 1)) {
    closest += 1;
  }
  return closest;
}

function isHidden(line: FeatureLine, previous: number, current: number, next: number): boolean {
  const left = current - previous;
  const right = next - current;
  const span = left + right;
  return (
    span * rowDistance(line, current) -
      right * rowDistance(line, previous) -
      left * rowDistance(line, next) -
      left * right * span >
    0
  );
}

function nearestRowsInColumns(isFeature: Uint8Array, { height, width }: GridSize): Int32Array {
  const featureRows = new Int32Array(width * height).fill(-1);
  const rows = new Int32Array(height);
  for (let column = 0; column < width; column += 1) {
    let rowCount = 0;
    for (let row = 0; row < height; row += 1) {
      if (isFeature[row * width + column] === 0) {
        continue;
      }
      rows[rowCount] = row;
      rowCount += 1;
    }
    if (rowCount === 0) {
      continue;
    }
    let position = 0;
    for (let row = 0; row < height; row += 1) {
      position = closestPosition(
        (candidate) => Math.abs((rows[candidate] ?? 0) - row),
        rowCount - 1,
        position,
      );
      featureRows[row * width + column] = rows[position] ?? 0;
    }
  }
  return featureRows;
}

function rowDistance({ featureRows, row, width }: FeatureLine, column: number): number {
  const featureRow = featureRows[row * width + column] ?? 0;
  return (featureRow - row) * (featureRow - row);
}

type FeatureLine = { featureRows: Int32Array; row: number; width: number };
