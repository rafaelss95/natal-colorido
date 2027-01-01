import type { RgbColor } from '#build/rgb-color';
import { roundToDigits } from '#drawing/kit/number-format';

const A_SCALE = 500;
const B_SCALE = 200;
const BYTE_SHIFT = 8;
const CHANNEL_MAXIMUM = 255;
const CHANNEL_MIDPOINT = 128;
const CUBE_ROOT_EXPONENT = 0.3333333333333333;
const CUBE_ROOT_LINEAR_BIAS = 0.13793103;
const CUBE_ROOT_LINEAR_SCALE = 7.787037;
const CUBE_ROOT_LINEAR_THRESHOLD = 0.008856452;
const CUBE_ROOT_TABLE_LENGTH = 3072;
const CUBE_ROOT_TABLE_STEP = 0.0004901961;
const GAMMA_LINEAR_SCALE = 12.92;
const GAMMA_LINEAR_THRESHOLD = 0.04045;
const GAMMA_BIAS = 0.055;
const GAMMA_POWER = 2.4;
const GAMMA_SHIFT = 3;
const LAB_SHIFT = 12;
const LIGHTNESS_BIAS = 16;
const LIGHTNESS_PERCENT_SCALE = 100;
const LIGHTNESS_SCALE = 116;
const ROUNDING_DIVISOR = 100;
const ROUNDING_BIAS = 50;
const COMBINED_SHIFT = LAB_SHIFT + GAMMA_SHIFT;
const GAMMA_TABLE_SCALE = CHANNEL_MAXIMUM * (1 << GAMMA_SHIFT);
const LIGHTNESS_TABLE_SCALE = Math.trunc(
  (LIGHTNESS_SCALE * CHANNEL_MAXIMUM + ROUNDING_BIAS) / ROUNDING_DIVISOR,
);
const LIGHTNESS_TABLE_SHIFT = -Math.trunc(
  (LIGHTNESS_BIAS * CHANNEL_MAXIMUM * (1 << COMBINED_SHIFT) + ROUNDING_BIAS) / ROUNDING_DIVISOR,
);
const cubeRootTableOverride = { index: 324, value: 17_745 } as const;
const conversionRows = [
  { blue: 0.180423, green: 0.35758, red: 0.412453, white: 0.950456 },
  { blue: 0.072169, green: 0.71516, red: 0.212671, white: 1 },
  { blue: 0.950227, green: 0.119193, red: 0.019334, white: 1.088754 },
] as const;
const gammaTable = buildGammaTable();
const cubeRootTable = buildCubeRootTable();
const xyzCoefficients = conversionRows.map(({ blue, green, red, white }) => ({
  blue: Math.round(((1 << LAB_SHIFT) * blue) / white),
  green: Math.round(((1 << LAB_SHIFT) * green) / white),
  red: Math.round(((1 << LAB_SHIFT) * red) / white),
}));
const labCache = new Map<number, LabColor>();

export function labColor(color: RgbColor): LabColor {
  const red = Math.trunc(color.red);
  const green = Math.trunc(color.green);
  const blue = Math.trunc(color.blue);
  const key = (((red << BYTE_SHIFT) | green) << BYTE_SHIFT) | blue;
  const cached = labCache.get(key);
  if (cached != null) {
    return cached;
  }
  const converted = convertToLab(red, green, blue);
  labCache.set(key, converted);
  return converted;
}

export function labDistance(one: RgbColor, other: RgbColor): number {
  const first = labColor(one);
  const second = labColor(other);
  const lightness =
    (first.lightness * LIGHTNESS_PERCENT_SCALE) / CHANNEL_MAXIMUM -
    (second.lightness * LIGHTNESS_PERCENT_SCALE) / CHANNEL_MAXIMUM;
  const greenRed = first.greenRed - CHANNEL_MIDPOINT - (second.greenRed - CHANNEL_MIDPOINT);
  const blueYellow = first.blueYellow - CHANNEL_MIDPOINT - (second.blueYellow - CHANNEL_MIDPOINT);
  return Math.sqrt(lightness * lightness + greenRed * greenRed + blueYellow * blueYellow);
}

function applyGamma(value: number): number {
  if (value <= GAMMA_LINEAR_THRESHOLD) {
    return Math.fround(value / GAMMA_LINEAR_SCALE);
  }
  return Math.fround(((value + GAMMA_BIAS) / (1 + GAMMA_BIAS)) ** GAMMA_POWER);
}

function buildCubeRootTable(): Int32Array {
  const table = new Int32Array(CUBE_ROOT_TABLE_LENGTH);
  const step = Math.fround(CUBE_ROOT_TABLE_STEP);
  const threshold = Math.fround(CUBE_ROOT_LINEAR_THRESHOLD);
  for (let index = 0; index < CUBE_ROOT_TABLE_LENGTH; index += 1) {
    const value = Math.fround(step * index);
    const root =
      value < threshold
        ? Math.fround(
            value * Math.fround(CUBE_ROOT_LINEAR_SCALE) + Math.fround(CUBE_ROOT_LINEAR_BIAS),
          )
        : Math.fround(value ** CUBE_ROOT_EXPONENT);
    table[index] = roundToDigits(Math.fround((1 << COMBINED_SHIFT) * root), 0);
  }
  table[cubeRootTableOverride.index] = cubeRootTableOverride.value;
  return table;
}

function buildGammaTable(): Int32Array {
  const table = new Int32Array(CHANNEL_MAXIMUM + 1);
  for (let index = 0; index <= CHANNEL_MAXIMUM; index += 1) {
    const value = Math.fround(index / CHANNEL_MAXIMUM);
    table[index] = roundToDigits(Math.fround(GAMMA_TABLE_SCALE * applyGamma(value)), 0);
  }
  return table;
}

function convertToLab(red: number, green: number, blue: number): LabColor {
  const linearRed = gammaTable[red] ?? 0;
  const linearGreen = gammaTable[green] ?? 0;
  const linearBlue = gammaTable[blue] ?? 0;
  const [xCube = 0, yCube = 0, zCube = 0] = xyzCoefficients.map(
    (coefficient) =>
      cubeRootTable[
        descale(
          linearRed * coefficient.red +
            linearGreen * coefficient.green +
            linearBlue * coefficient.blue,
          LAB_SHIFT,
        )
      ] ?? 0,
  );
  const offset = CHANNEL_MIDPOINT * (1 << COMBINED_SHIFT);
  return {
    blueYellow: clampChannel(descale(B_SCALE * (yCube - zCube) + offset, COMBINED_SHIFT)),
    greenRed: clampChannel(descale(A_SCALE * (xCube - yCube) + offset, COMBINED_SHIFT)),
    lightness: clampChannel(
      descale(LIGHTNESS_TABLE_SCALE * yCube + LIGHTNESS_TABLE_SHIFT, COMBINED_SHIFT),
    ),
  };
}

function clampChannel(value: number): number {
  return Math.min(Math.max(value, 0), CHANNEL_MAXIMUM);
}

function descale(value: number, shift: number): number {
  return (value + (1 << (shift - 1))) >> shift;
}

type LabColor = { blueYellow: number; greenRed: number; lightness: number };
