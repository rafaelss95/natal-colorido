import type { Mask } from '#drawing/sprites/mask';

export enum Connectivity {
  EDGES = 'edges',
  EDGES_AND_CORNERS = 'edges-and-corners',
}

export function labelComponents(mask: Mask, connectivity: Connectivity): ComponentLabels {
  const { height, pixels, width } = mask;
  const provisional = new Int32Array(pixels.length);
  const parents: number[] = [0];
  const findRoot = (label: number): number => {
    let root = label;
    while ((parents[root] ?? root) !== root) {
      root = parents[root] ?? root;
    }
    return root;
  };
  const unite = (first: number, second: number): number => {
    const firstRoot = findRoot(first);
    const secondRoot = findRoot(second);
    const root = Math.min(firstRoot, secondRoot);
    parents[firstRoot] = root;
    parents[secondRoot] = root;
    return root;
  };
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const index = row * width + column;
      if (pixels[index] === 0) {
        continue;
      }
      let label = 0;
      for (const neighbor of earlierNeighbors({ column, connectivity, row, width })) {
        const neighborLabel = provisional[neighbor] ?? 0;
        label = mergedLabel({ findRoot, label, neighborLabel, unite });
      }
      if (label === 0) {
        label = parents.length;
        parents.push(label);
      }
      provisional[index] = label;
    }
  }
  return finalLabels(provisional, parents, findRoot);
}

function mergedLabel({ findRoot, label, neighborLabel, unite }: LabelMerge): number {
  if (neighborLabel === 0) {
    return label;
  }
  return label === 0 ? findRoot(neighborLabel) : unite(label, neighborLabel);
}

function earlierNeighbors({
  column,
  connectivity,
  row,
  width,
}: NeighborSearch): ReadonlyArray<number> {
  const neighbors: number[] = [];
  if (column > 0) {
    neighbors.push(row * width + column - 1);
  }
  if (row === 0) {
    return neighbors;
  }
  const above = (row - 1) * width + column;
  neighbors.push(above);
  switch (connectivity) {
    case Connectivity.EDGES:
      return neighbors;
    case Connectivity.EDGES_AND_CORNERS:
      return [neighbors, cornersAbove(above, column, width)].flat();
  }
}

function cornersAbove(above: number, column: number, width: number): ReadonlyArray<number> {
  const corners: number[] = [];
  if (column > 0) {
    corners.push(above - 1);
  }
  if (column < width - 1) {
    corners.push(above + 1);
  }
  return corners;
}

function finalLabels(
  provisional: Int32Array,
  parents: ReadonlyArray<number>,
  findRoot: (label: number) => number,
): ComponentLabels {
  const finalOfRoot = new Int32Array(parents.length);
  let count = 1;
  for (let label = 1; label < parents.length; label += 1) {
    const root = findRoot(label);
    if (root !== label) {
      continue;
    }
    finalOfRoot[label] = count;
    count += 1;
  }
  const labels = new Int32Array(provisional.length);
  const areas = new Int32Array(count);
  for (const [index, label] of provisional.entries()) {
    const finalLabel = label === 0 ? 0 : (finalOfRoot[findRoot(label)] ?? 0);
    labels[index] = finalLabel;
    areas[finalLabel] = (areas[finalLabel] ?? 0) + 1;
  }
  return { areas, count, labels };
}

export type ComponentLabels = { areas: Int32Array; count: number; labels: Int32Array };

type LabelMerge = {
  findRoot: (label: number) => number;
  label: number;
  neighborLabel: number;
  unite: (first: number, second: number) => number;
};

type NeighborSearch = { column: number; connectivity: Connectivity; row: number; width: number };
