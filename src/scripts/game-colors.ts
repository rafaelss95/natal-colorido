import type { RgbColor } from '#scripts/game-canvas';
import type { ActiveDrawing } from '#scripts/game-painting-state';
import { colorFromText, whiteColor } from '#scripts/game-canvas';
import { freeSwatchButtons } from '#scripts/game-swatches';
import { ERASER_INDEX } from '#source/paint-progress';

const colorContext = document.createElement('canvas').getContext('2d');

export function colorText(color: RgbColor): string {
  return `rgb(${color.join(' ')})`;
}

export function freeColor(index: number): RgbColor {
  const swatch = freeSwatchButtons.find((button) => Number(button.dataset.free) === index);
  if (swatch == null || colorContext == null || index === ERASER_INDEX) {
    return whiteColor;
  }
  return colorFromText(getComputedStyle(swatch).getPropertyValue('--swatch-color'), colorContext);
}

export function paletteColor(drawing: ActiveDrawing, number: number): RgbColor {
  const entry = drawing.data.palette.find((candidate) => candidate.number === number);
  return entry == null || colorContext == null
    ? whiteColor
    : colorFromText(entry.color, colorContext);
}
