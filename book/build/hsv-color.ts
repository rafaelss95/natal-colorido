import type { RgbColor } from '#build/rgb-color';
import { roundToDigits } from '#drawing/kit/number-format';

const BLUE_HUE_SECTOR = 4;
const CHANNEL_MAXIMUM = 255;
const GREEN_HUE_SECTOR = 2;
const HSV_SHIFT = 12;
const HUE_RANGE = 180;
const SECTOR_COUNT = 6;
const hueDivisors = buildDivisorTable((HUE_RANGE << HSV_SHIFT) / SECTOR_COUNT);
const saturationDivisors = buildDivisorTable(CHANNEL_MAXIMUM << HSV_SHIFT);

export function hsvColor(color: RgbColor): HsvColor {
  const red = Math.trunc(color.red);
  const green = Math.trunc(color.green);
  const blue = Math.trunc(color.blue);
  const value = Math.max(red, green, blue);
  const difference = value - Math.min(red, green, blue);
  const rounding = 1 << (HSV_SHIFT - 1);
  const saturation = (difference * (saturationDivisors[value] ?? 0) + rounding) >> HSV_SHIFT;
  const scaledHue =
    (sectorHue({ blue, green, red }, value, difference) * (hueDivisors[difference] ?? 0) +
      rounding) >>
    HSV_SHIFT;
  const hue = scaledHue < 0 ? scaledHue + HUE_RANGE : scaledHue;
  return { hue, saturation, value };
}

function buildDivisorTable(numerator: number): Int32Array {
  const table = new Int32Array(CHANNEL_MAXIMUM + 1);
  for (let index = 1; index <= CHANNEL_MAXIMUM; index += 1) {
    table[index] = roundToDigits(numerator / index, 0);
  }
  return table;
}

function sectorHue({ blue, green, red }: RgbColor, value: number, difference: number): number {
  if (value === red) {
    return green - blue;
  } else if (value === green) {
    return blue - red + GREEN_HUE_SECTOR * difference;
  }
  return red - green + BLUE_HUE_SECTOR * difference;
}

type HsvColor = { hue: number; saturation: number; value: number };
