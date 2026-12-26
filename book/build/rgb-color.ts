import { hexadecimalFrom } from '@rafaelss95/toolkit/parsed-number';
import { roundToDigits } from '#drawing/kit/number-format';
import { HexColorError } from '#source/errors/hex-color-error';

const HEX_PAIR_LENGTH = 2;
const HEX_RADIX = 16;
const HEX_COLOR_PATTERN = /^#(?<red>[\da-f]{2})(?<green>[\da-f]{2})(?<blue>[\da-f]{2})$/iu;

export function formatHexColor({ blue, green, red }: RgbColor): string {
  const pairs = [red, green, blue].map((channel) =>
    roundToDigits(channel, 0).toString(HEX_RADIX).padStart(HEX_PAIR_LENGTH, '0'),
  );
  return `#${pairs.join('')}`;
}

export function parseHexColor(text: string): RgbColor {
  const groups = HEX_COLOR_PATTERN.exec(text)?.groups;
  if (groups == null) {
    throw new HexColorError(text);
  }
  const { blue = '', green = '', red = '' } = groups;
  return { blue: hexadecimalFrom(blue), green: hexadecimalFrom(green), red: hexadecimalFrom(red) };
}

export type RgbColor = { blue: number; green: number; red: number };
