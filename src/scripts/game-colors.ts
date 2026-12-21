import type { RgbColor } from '#scripts/game-canvas';
import type { ActiveDrawing } from '#scripts/game-painting-state';
import { whiteColor } from '#scripts/game-canvas';
import { freeSwatchButtons } from '#scripts/game-swatches';
import { ERASER_INDEX } from '#source/paint-progress';

const HEXADECIMAL_BASE_NUMBER = 16;
const HEX_COLOR_PATTERN = /^#(?<red>[\da-f]{2})(?<green>[\da-f]{2})(?<blue>[\da-f]{2})$/iu;
const colorContext = document.createElement('canvas').getContext('2d');

function colorFromText(text: string): RgbColor {
  if (colorContext == null) {
    return whiteColor;
  }
  colorContext.fillStyle = text.trim();
  const [, red = '0', green = '0', blue = '0'] =
    HEX_COLOR_PATTERN.exec(colorContext.fillStyle) ?? [];
  return [
    Number.parseInt(red, HEXADECIMAL_BASE_NUMBER),
    Number.parseInt(green, HEXADECIMAL_BASE_NUMBER),
    Number.parseInt(blue, HEXADECIMAL_BASE_NUMBER),
  ];
}

export function colorText(color: RgbColor): string {
  return `rgb(${color.join(' ')})`;
}

export function freeColor(index: number): RgbColor {
  const swatch = freeSwatchButtons.find((button) => Number(button.dataset.free) === index);
  if (swatch == null || index === ERASER_INDEX) {
    return whiteColor;
  }
  return colorFromText(getComputedStyle(swatch).getPropertyValue('--swatch-color'));
}

export function paletteColor(drawing: ActiveDrawing, number: number): RgbColor {
  const entry = drawing.data.palette.find((candidate) => candidate.number === number);
  return entry == null ? whiteColor : colorFromText(entry.color);
}
