export function labelComponents(
  foreground: Uint8Array,
  width: number,
  height: number,
): ComponentLabeling {
  const labels = new Int32Array(width * height);
  const components: ComponentStatistics[] = [];
  const stack = new Int32Array(width * height);
  for (let start = 0; start < labels.length; start += 1) {
    if (foreground[start] === 0 || labels[start] !== 0) {
      continue;
    }
    components.push(
      fillComponent(
        { foreground, labels, size: { height, width }, stack },
        start,
        components.length + 1,
      ),
    );
  }
  return { components, labels };
}

function fillComponent(
  { foreground, labels, size, stack }: FloodFill,
  start: number,
  label: number,
): ComponentStatistics {
  const statistics = {
    area: 0,
    bottomRow: 0,
    label,
    leftColumn: size.width,
    rightColumn: 0,
    topRow: size.height,
  };
  labels[start] = label;
  stack[0] = start;
  let stackLength = 1;
  while (stackLength > 0) {
    stackLength -= 1;
    const pixel = stack[stackLength] ?? 0;
    const row = Math.trunc(pixel / size.width);
    const column = pixel - row * size.width;
    includePixel(statistics, column, row);
    for (const neighbor of neighborPixels(pixel, column, row, size)) {
      if (foreground[neighbor] === 0 || labels[neighbor] !== 0) {
        continue;
      }
      labels[neighbor] = label;
      stack[stackLength] = neighbor;
      stackLength += 1;
    }
  }
  return statistics;
}

function includePixel(statistics: ComponentStatistics, column: number, row: number): void {
  statistics.area += 1;
  statistics.bottomRow = Math.max(statistics.bottomRow, row);
  statistics.leftColumn = Math.min(statistics.leftColumn, column);
  statistics.rightColumn = Math.max(statistics.rightColumn, column);
  statistics.topRow = Math.min(statistics.topRow, row);
}

function neighborPixels(
  pixel: number,
  column: number,
  row: number,
  { height, width }: GridSize,
): ReadonlyArray<number> {
  const neighbors: number[] = [];
  if (row > 0) {
    neighbors.push(pixel - width);
  }
  if (column > 0) {
    neighbors.push(pixel - 1);
  }
  if (column < width - 1) {
    neighbors.push(pixel + 1);
  }
  if (row < height - 1) {
    neighbors.push(pixel + width);
  }
  return neighbors;
}

type ComponentLabeling = { components: ReadonlyArray<ComponentStatistics>; labels: Int32Array };

export type ComponentStatistics = {
  area: number;
  bottomRow: number;
  label: number;
  leftColumn: number;
  rightColumn: number;
  topRow: number;
};

type FloodFill = { foreground: Uint8Array; labels: Int32Array; size: GridSize; stack: Int32Array };

export type GridSize = { height: number; width: number };
