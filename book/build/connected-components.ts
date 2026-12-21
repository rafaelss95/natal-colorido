export function labelComponents(
  foreground: Uint8Array,
  width: number,
  height: number,
): ComponentLabeling {
  return new ComponentLabeler(foreground, { height, width }).labeling();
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

class ComponentLabeler {
  readonly #foreground: Uint8Array;
  readonly #labels: Int32Array;
  readonly #size: GridSize;
  readonly #stack: Int32Array;

  constructor(foreground: Uint8Array, size: GridSize) {
    this.#foreground = foreground;
    this.#labels = new Int32Array(size.width * size.height);
    this.#size = size;
    this.#stack = new Int32Array(size.width * size.height);
  }

  labeling(): ComponentLabeling {
    const components: ComponentStatistics[] = [];
    for (let start = 0; start < this.#labels.length; start += 1) {
      if (!this.#isOpen(start)) {
        continue;
      }
      components.push(this.#fill(start, components.length + 1));
    }
    return { components, labels: this.#labels };
  }

  #fill(start: number, label: number): ComponentStatistics {
    const { height, width } = this.#size;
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
      for (const neighbor of neighborPixels(pixel, column, row, this.#size)) {
        if (!this.#isOpen(neighbor)) {
          continue;
        }
        this.#labels[neighbor] = label;
        this.#stack[stackLength] = neighbor;
        stackLength += 1;
      }
    }
    return { area, label, ...box };
  }

  #isOpen(pixel: number): boolean {
    return this.#foreground[pixel] !== 0 && this.#labels[pixel] === 0;
  }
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

export type GridSize = { height: number; width: number };
