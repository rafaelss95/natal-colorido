import type { GridSize } from '#build/connected-components.ts';

export function dilateTowardBottomRight(mask: Uint8Array, { height, width }: GridSize): Uint8Array {
  const dilated = new Uint8Array(mask.length);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const pixel = row * width + column;
      const hasLeft = column > 0 && mask[pixel - 1] !== 0;
      const hasAbove = row > 0 && mask[pixel - width] !== 0;
      const hasAboveLeft = row > 0 && column > 0 && mask[pixel - width - 1] !== 0;
      dilated[pixel] = mask[pixel] !== 0 || hasLeft || hasAbove || hasAboveLeft ? 1 : 0;
    }
  }
  return dilated;
}

export function erodeSquare(mask: Uint8Array, size: GridSize, radius: number): Uint8Array {
  const horizontal = erodeLines(mask, size, { lineStep: size.width, radius, step: 1 });
  return erodeLines(horizontal, size, { lineStep: 1, radius, step: size.width });
}

function erodeLines(mask: Uint8Array, { height, width }: GridSize, walk: LineWalk): Uint8Array {
  const eroded = new Uint8Array(mask.length);
  const isHorizontal = walk.step === 1;
  const lineCount = isHorizontal ? height : width;
  const lineLength = isHorizontal ? width : height;
  for (let line = 0; line < lineCount; line += 1) {
    const start = line * walk.lineStep;
    let lastGap = -Infinity;
    const gapAfter = new Int32Array(lineLength);
    let nextGap = Infinity;
    for (let position = lineLength - 1; position >= 0; position -= 1) {
      if (mask[start + position * walk.step] === 0) {
        nextGap = position;
      }
      gapAfter[position] = Number.isFinite(nextGap) ? nextGap : lineLength + walk.radius + 1;
    }
    for (let position = 0; position < lineLength; position += 1) {
      if (mask[start + position * walk.step] === 0) {
        lastGap = position;
      }
      const isClear =
        position - lastGap > walk.radius && (gapAfter[position] ?? 0) - position > walk.radius;
      eroded[start + position * walk.step] = isClear ? 1 : 0;
    }
  }
  return eroded;
}

type LineWalk = { lineStep: number; radius: number; step: number };
