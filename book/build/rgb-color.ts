import { roundHalfToEven } from '#build/python-number.ts';

const HEX_PAIR_LENGTH = 2;
const HEX_RADIX = 16;
const hexColorPattern = /^#(?<red>[\da-f]{2})(?<green>[\da-f]{2})(?<blue>[\da-f]{2})$/iu;

export function formatHexColor({ blue, green, red }: RgbColor): string {
  const pairs = [red, green, blue].map((channel) =>
    roundHalfToEven(channel).toString(HEX_RADIX).padStart(HEX_PAIR_LENGTH, '0'),
  );
  return `#${pairs.join('')}`;
}

export function parseHexColor(text: string): RgbColor {
  const groups = hexColorPattern.exec(text)?.groups;
  if (groups == null) {
    throw new Error(`${text} is not a hex color`);
  }
  const { blue = '', green = '', red = '' } = groups;
  return {
    blue: Number.parseInt(blue, HEX_RADIX),
    green: Number.parseInt(green, HEX_RADIX),
    red: Number.parseInt(red, HEX_RADIX),
  };
}

export type RgbColor = { blue: number; green: number; red: number };
