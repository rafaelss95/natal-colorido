import type { GrayImage } from '#drawing/sprites/raster';

const KERNEL_HALVES = 2;

export function belowThreshold(image: GrayImage, limit: number): Mask {
  const pixels = new Uint8Array(image.pixels.length);
  for (const [index, value] of image.pixels.entries()) {
    pixels[index] = value < limit ? 1 : 0;
  }
  return { height: image.height, pixels, width: image.width };
}

export function bounds(mask: Mask): MaskBounds {
  let bottom = -1;
  let left = mask.width;
  let right = -1;
  let top = mask.height;
  for (let row = 0; row < mask.height; row += 1) {
    for (let column = 0; column < mask.width; column += 1) {
      if (mask.pixels[row * mask.width + column] === 0) {
        continue;
      }
      bottom = Math.max(bottom, row);
      left = Math.min(left, column);
      right = Math.max(right, column);
      top = Math.min(top, row);
    }
  }
  return { bottom, left, right, top };
}

export function combine(first: Mask, second: Mask): Mask {
  const pixels = new Uint8Array(first.pixels.length);
  for (const [index, value] of first.pixels.entries()) {
    pixels[index] = value & (second.pixels[index] ?? 0);
  }
  return { height: first.height, pixels, width: first.width };
}

export function dilate(mask: Mask, kernel: Kernel): Mask {
  const { height, width } = mask;
  const radius = (kernel.size - 1) / KERNEL_HALVES;
  const reaches = kernelReaches(kernel);
  const rowsByReach = new Map<number, Uint8Array>();
  const pixels = new Uint8Array(mask.pixels.length);
  for (const [index, reach] of reaches.entries()) {
    if (reach < 0) {
      continue;
    }
    const spread = rowsByReach.get(reach) ?? horizontalSpread(mask, reach);
    rowsByReach.set(reach, spread);
    const rowShift = index - radius;
    const firstRow = Math.max(0, -rowShift);
    const lastRow = Math.min(height, height - rowShift);
    for (let position = firstRow * width; position < lastRow * width; position += 1) {
      pixels[position] = (pixels[position] ?? 0) | (spread[position + rowShift * width] ?? 0);
    }
  }
  return { height, pixels, width };
}

export function ellipseKernel(size: number): Kernel {
  const radius = Math.floor(size / KERNEL_HALVES);
  const cells = new Uint8Array(size * size);
  for (let row = 0; row < size; row += 1) {
    const offset = row - radius;
    if (Math.abs(offset) > radius) {
      continue;
    }
    const reach = Math.round(
      radius * Math.sqrt((radius * radius - offset * offset) / (radius * radius)),
    );
    const start = Math.max(radius - reach, 0);
    const end = Math.min(radius + reach + 1, size);
    cells.fill(1, row * size + start, row * size + end);
  }
  return { cells, size };
}

export function interior(blocked: Mask): Mask {
  const { height, width } = blocked;
  const paddedWidth = width + KERNEL_HALVES;
  const isOutside = outsideCells(paddedOpenCells(blocked), paddedWidth);
  const pixels = new Uint8Array(width * height);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      pixels[row * width + column] = isOutside[(row + 1) * paddedWidth + column + 1] === 1 ? 0 : 1;
    }
  }
  return { height, pixels, width };
}

export function inverse(mask: Mask): Mask {
  return { height: mask.height, pixels: mask.pixels.map((value) => 1 - value), width: mask.width };
}

function gridNeighbors(position: number, width: number, length: number): ReadonlyArray<number> {
  const column = position % width;
  return [
    column > 0 ? position - 1 : -1,
    column < width - 1 ? position + 1 : -1,
    position - width,
    position + width,
  ].filter((next) => next >= 0 && next < length);
}

function outsideCells(isOpen: Uint8Array, paddedWidth: number): Uint8Array {
  const isOutside = new Uint8Array(isOpen.length);
  const stack = new Int32Array(isOpen.length);
  let stackSize = 1;
  isOutside[0] = 1;
  while (stackSize > 0) {
    stackSize -= 1;
    const position = stack[stackSize] ?? 0;
    for (const next of gridNeighbors(position, paddedWidth, isOpen.length)) {
      if (isOutside[next] === 1 || isOpen[next] === 0) {
        continue;
      }
      isOutside[next] = 1;
      stack[stackSize] = next;
      stackSize += 1;
    }
  }
  return isOutside;
}

function paddedOpenCells({ height, pixels, width }: Mask): Uint8Array {
  const paddedWidth = width + KERNEL_HALVES;
  const isOpen = new Uint8Array(paddedWidth * (height + KERNEL_HALVES)).fill(1);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      isOpen[(row + 1) * paddedWidth + column + 1] = pixels[row * width + column] === 0 ? 1 : 0;
    }
  }
  return isOpen;
}

function horizontalSpread(mask: Mask, reach: number): Uint8Array {
  const { height, width } = mask;
  const spread = new Uint8Array(mask.pixels.length);
  const counts = new Int32Array(width + 1);
  for (let row = 0; row < height; row += 1) {
    const rowStart = row * width;
    for (let column = 0; column < width; column += 1) {
      counts[column + 1] = (counts[column] ?? 0) + (mask.pixels[rowStart + column] ?? 0);
    }
    for (let column = 0; column < width; column += 1) {
      const end = Math.min(column + reach + 1, width);
      const start = Math.max(column - reach, 0);
      spread[rowStart + column] = (counts[end] ?? 0) - (counts[start] ?? 0) > 0 ? 1 : 0;
    }
  }
  return spread;
}

function kernelReaches(kernel: Kernel): ReadonlyArray<number> {
  const radius = (kernel.size - 1) / KERNEL_HALVES;
  const reaches: number[] = [];
  for (let row = 0; row < kernel.size; row += 1) {
    let reach = -1;
    for (let column = 0; column < kernel.size; column += 1) {
      if (kernel.cells[row * kernel.size + column] !== 1) {
        continue;
      }
      reach = Math.max(reach, Math.abs(column - radius));
    }
    reaches.push(reach);
  }
  return reaches;
}

export type Kernel = { cells: Uint8Array; size: number };

export type Mask = { height: number; pixels: Uint8Array; width: number };

export type MaskBounds = { bottom: number; left: number; right: number; top: number };
