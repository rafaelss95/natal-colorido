import type { RgbColor } from '#build/rgb-color';
import { EmptyRegionError } from '#source/errors/empty-region-error';

const BLUE_CHANNEL_INDEX = 2;
const GREEN_KEY_WEIGHT = 100;
const QUANTIZATION_STEP = 12;
const RED_KEY_WEIGHT = 10_000;
const RGB_CHANNEL_COUNT = 3;

export function dominantColor(samples: ReadonlyArray<number>, image: Uint8Array): RgbColor {
  let top: ColorBucket | null = null;
  for (const bucket of colorBuckets(samples, image)) {
    if (top != null && !isAhead(bucket, top)) {
      continue;
    }
    top = bucket;
  }
  if (top == null) {
    throw new EmptyRegionError();
  }
  return {
    blue: top.blueSum / top.count,
    green: top.greenSum / top.count,
    red: top.redSum / top.count,
  };
}

function colorBuckets(
  samples: ReadonlyArray<number>,
  image: Uint8Array,
): ReadonlyArray<ColorBucket> {
  const buckets = new Map<number, ColorBucket>();
  for (const pixel of samples) {
    const offset = pixel * RGB_CHANNEL_COUNT;
    const red = image[offset] ?? 0;
    const green = image[offset + 1] ?? 0;
    const blue = image[offset + BLUE_CHANNEL_INDEX] ?? 0;
    const key =
      Math.trunc(red / QUANTIZATION_STEP) * RED_KEY_WEIGHT +
      Math.trunc(green / QUANTIZATION_STEP) * GREEN_KEY_WEIGHT +
      Math.trunc(blue / QUANTIZATION_STEP);
    const bucket = buckets.get(key) ?? { blueSum: 0, count: 0, greenSum: 0, key, redSum: 0 };
    buckets.set(key, {
      blueSum: bucket.blueSum + blue,
      count: bucket.count + 1,
      greenSum: bucket.greenSum + green,
      key,
      redSum: bucket.redSum + red,
    });
  }
  return [...buckets.values()];
}

function isAhead(bucket: ColorBucket, top: ColorBucket): boolean {
  return bucket.count > top.count || (bucket.count === top.count && bucket.key <= top.key);
}

type ColorBucket = {
  blueSum: number;
  count: number;
  greenSum: number;
  key: number;
  redSum: number;
};
