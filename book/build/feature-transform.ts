import type { GridSize } from '#build/connected-components.ts';

export function nearestFeaturePixels(isFeature: Uint8Array, size: GridSize): Int32Array {
  const featureRows = nearestRowsInColumns(isFeature, size);
  const nearest = new Int32Array(size.width * size.height).fill(-1);
  const envelope = new Int32Array(size.width);
  for (let row = 0; row < size.height; row += 1) {
    const line = { featureRows, row, width: size.width };
    const last = buildEnvelope(line, envelope);
    if (last < 0) {
      continue;
    }
    let position = 0;
    for (let column = 0; column < size.width; column += 1) {
      position = closestEnvelopePosition(line, envelope, { column, last, position });
      const featureColumn = envelope[position] ?? 0;
      nearest[row * size.width + column] =
        (featureRows[row * size.width + featureColumn] ?? 0) * size.width + featureColumn;
    }
  }
  return nearest;
}

function buildEnvelope(line: FeatureLine, envelope: Int32Array): number {
  let last = -1;
  for (let column = 0; column < line.width; column += 1) {
    if ((line.featureRows[line.row * line.width + column] ?? -1) < 0) {
      continue;
    }
    while (last >= 1 && isHidden(line, envelope[last - 1] ?? 0, envelope[last] ?? 0, column)) {
      last -= 1;
    }
    last += 1;
    envelope[last] = column;
  }
  return last;
}

function closestEnvelopePosition(
  line: FeatureLine,
  envelope: Int32Array,
  { column, last, position }: EnvelopeQuery,
): number {
  const distanceTo = (candidate: number): number =>
    rowDistance(line, candidate) + (candidate - column) * (candidate - column);
  let closest = position;
  let best = distanceTo(envelope[closest] ?? 0);
  while (closest < last) {
    const next = distanceTo(envelope[closest + 1] ?? 0);
    if (best <= next) {
      break;
    }
    best = next;
    closest += 1;
  }
  return closest;
}

function closestRowPosition(
  rows: Int32Array,
  rowCount: number,
  row: number,
  position: number,
): number {
  let closest = position;
  let best = Math.abs((rows[closest] ?? 0) - row);
  while (closest < rowCount - 1) {
    const next = Math.abs((rows[closest + 1] ?? 0) - row);
    if (best <= next) {
      break;
    }
    best = next;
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
      position = closestRowPosition(rows, rowCount, row, position);
      featureRows[row * width + column] = rows[position] ?? 0;
    }
  }
  return featureRows;
}

function rowDistance({ featureRows, row, width }: FeatureLine, column: number): number {
  const featureRow = featureRows[row * width + column] ?? 0;
  return (featureRow - row) * (featureRow - row);
}

type EnvelopeQuery = { column: number; last: number; position: number };

type FeatureLine = { featureRows: Int32Array; row: number; width: number };
