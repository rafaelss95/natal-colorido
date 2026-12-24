import type { Mask } from '#drawing/sprites/mask';

export enum Connectivity {
  EDGES = 'edges',
  EDGES_AND_CORNERS = 'edges-and-corners',
}

const edgeSteps = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
] as const;
const cornerSteps = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;
const neighborSteps = {
  [Connectivity.EDGES]: edgeSteps,
  [Connectivity.EDGES_AND_CORNERS]: [edgeSteps, cornerSteps].flat(),
} as const satisfies Record<Connectivity, ReadonlyArray<readonly [number, number]>>;

export function labelComponents(mask: Mask, connectivity: Connectivity): ComponentLabeling {
  return new ComponentLabeler(mask, connectivity).labeling();
}

class ComponentLabeler {
  readonly #connectivity: Connectivity;
  readonly #labels: Int32Array;
  readonly #mask: Mask;
  readonly #stack: Int32Array;

  constructor(mask: Mask, connectivity: Connectivity) {
    this.#connectivity = connectivity;
    this.#labels = new Int32Array(mask.pixels.length);
    this.#mask = mask;
    this.#stack = new Int32Array(mask.pixels.length);
  }

  labeling(): ComponentLabeling {
    const components: ComponentStatistics[] = [];
    let background = this.#labels.length;
    for (let start = 0; start < this.#labels.length; start += 1) {
      if (!this.#isOpen(start)) {
        continue;
      }
      const component = this.#fill(start, components.length + 1);
      components.push(component);
      background -= component.area;
    }
    const areas = [background, ...components.map(({ area }) => area)];
    return { areas, components, count: areas.length, labels: this.#labels };
  }

  #fill(start: number, label: number): ComponentStatistics {
    const { height, width } = this.#mask;
    const box = { bottomRow: 0, leftColumn: width, rightColumn: 0, topRow: height };
    let area = 0;
    this.#labels[start] = label;
    this.#stack[0] = start;
    let stackLength = 1;
    while (stackLength > 0) {
      stackLength -= 1;
      const pixel = this.#stack[stackLength] ?? 0;
      const row = Math.trunc(pixel / width);
      const column = pixel - row * width;
      area += 1;
      box.bottomRow = Math.max(box.bottomRow, row);
      box.leftColumn = Math.min(box.leftColumn, column);
      box.rightColumn = Math.max(box.rightColumn, column);
      box.topRow = Math.min(box.topRow, row);
      for (const neighbor of this.#openNeighbors(column, row)) {
        this.#labels[neighbor] = label;
        this.#stack[stackLength] = neighbor;
        stackLength += 1;
      }
    }
    return { area, label, ...box };
  }

  #isOpen(pixel: number): boolean {
    return this.#mask.pixels[pixel] !== 0 && this.#labels[pixel] === 0;
  }

  #openNeighbors(column: number, row: number): ReadonlyArray<number> {
    const { height, width } = this.#mask;
    const neighbors: number[] = [];
    for (const [columnStep, rowStep] of neighborSteps[this.#connectivity]) {
      const left = column + columnStep;
      const top = row + rowStep;
      const pixel = top * width + left;
      const isInside = left >= 0 && left < width && top >= 0 && top < height;
      if (isInside && this.#isOpen(pixel)) {
        neighbors.push(pixel);
      }
    }
    return neighbors;
  }
}

export type ComponentLabeling = {
  areas: ReadonlyArray<number>;
  components: ReadonlyArray<ComponentStatistics>;
  count: number;
  labels: Int32Array;
};

export type ComponentStatistics = {
  area: number;
  bottomRow: number;
  label: number;
  leftColumn: number;
  rightColumn: number;
  topRow: number;
};
