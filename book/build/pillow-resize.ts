import type { RasterImage } from '#build/raster-image.ts';
import { createRasterImage } from '#build/raster-image.ts';

const CHANNEL_MAXIMUM = 255;
const LANCZOS_LOBE_COUNT = 3;
const PIXEL_CENTER_RATIO = 0.5;
const PRECISION_BITS = 22;
const ROUNDING_BIAS = 0.5;
const FIXED_POINT_SCALE = 1 << PRECISION_BITS;

export function pillowLanczosResize(
  image: RasterImage,
  width: number,
  height: number,
): RasterImage {
  const horizontal = resampleAxis(image, width, true);
  return resampleAxis(horizontal, height, false);
}

export function pillowThumbnailSize(
  { height, width }: RasterImage,
  maximumWidth: number,
  maximumHeight: number,
): ThumbnailSize {
  if (maximumWidth >= width && maximumHeight >= height) {
    return { height, width };
  }
  const aspect = width / height;
  if (maximumWidth / maximumHeight >= aspect) {
    const fittedWidth = closestInteger(maximumHeight * aspect, (candidate) =>
      Math.abs(aspect - candidate / maximumHeight),
    );
    return { height: maximumHeight, width: fittedWidth };
  }
  const fittedHeight = closestInteger(maximumWidth / aspect, (candidate) =>
    candidate === 0 ? 0 : Math.abs(aspect - maximumWidth / candidate),
  );
  return { height: fittedHeight, width: maximumWidth };
}

function closestInteger(value: number, error: (candidate: number) => number): number {
  const lower = Math.floor(value);
  const upper = Math.ceil(value);
  return Math.max(error(upper) < error(lower) ? upper : lower, 1);
}

function convolvedChannel(
  pixels: Uint8Array,
  kernel: Kernel,
  inputStart: number,
  inputStride: number,
): number {
  let sum = 1 << (PRECISION_BITS - 1);
  for (const [tap, weight] of kernel.weights.entries()) {
    sum += (pixels[inputStart + tap * inputStride] ?? 0) * weight;
  }
  return Math.min(Math.max(Math.floor(sum / FIXED_POINT_SCALE), 0), CHANNEL_MAXIMUM);
}

function lanczos(position: number): number {
  if (position < -LANCZOS_LOBE_COUNT || position >= LANCZOS_LOBE_COUNT) {
    return 0;
  }
  return sinc(position) * sinc(position / LANCZOS_LOBE_COUNT);
}

function resampleAxis(
  image: RasterImage,
  outputLength: number,
  isHorizontal: boolean,
): RasterImage {
  const inputLength = isHorizontal ? image.width : image.height;
  if (outputLength === inputLength) {
    return image;
  }
  const kernels = resampleKernels(inputLength, outputLength);
  const output = isHorizontal
    ? createRasterImage(outputLength, image.height, image.channelCount)
    : createRasterImage(image.width, outputLength, image.channelCount);
  const strides = {
    input: isHorizontal ? image.channelCount : image.width * image.channelCount,
    inputLine: isHorizontal ? image.width * image.channelCount : image.channelCount,
    output: isHorizontal ? output.channelCount : output.width * output.channelCount,
    outputLine: isHorizontal ? output.width * output.channelCount : output.channelCount,
  };
  const lineCount = isHorizontal ? image.height : image.width;
  for (let line = 0; line < lineCount; line += 1) {
    for (const [position, kernel] of kernels.entries()) {
      for (let channel = 0; channel < image.channelCount; channel += 1) {
        const inputStart = line * strides.inputLine + kernel.start * strides.input + channel;
        output.pixels[line * strides.outputLine + position * strides.output + channel] =
          convolvedChannel(image.pixels, kernel, inputStart, strides.input);
      }
    }
  }
  return output;
}

function resampleKernels(inputLength: number, outputLength: number): ReadonlyArray<Kernel> {
  const scale = inputLength / outputLength;
  const filterScale = Math.max(scale, 1);
  const support = LANCZOS_LOBE_COUNT * filterScale;
  const inverseFilterScale = 1 / filterScale;
  const kernels: Kernel[] = [];
  for (let position = 0; position < outputLength; position += 1) {
    const center = (position + PIXEL_CENTER_RATIO) * scale;
    const start = Math.max(Math.trunc(center - support + ROUNDING_BIAS), 0);
    const end = Math.min(Math.trunc(center + support + ROUNDING_BIAS), inputLength);
    const rawWeights: number[] = [];
    for (let tap = start; tap < end; tap += 1) {
      rawWeights.push(lanczos((tap - center + PIXEL_CENTER_RATIO) * inverseFilterScale));
    }
    const total = rawWeights.reduce((accumulator, weight) => accumulator + weight, 0);
    const weights = rawWeights.map((weight) => {
      const normalized = total === 0 ? weight : weight / total;
      return Math.trunc(normalized * FIXED_POINT_SCALE + Math.sign(normalized) * ROUNDING_BIAS);
    });
    kernels.push({ start, weights });
  }
  return kernels;
}

function sinc(position: number): number {
  if (position === 0) {
    return 1;
  }
  const angle = position * Math.PI;
  return Math.sin(angle) / angle;
}

type Kernel = { start: number; weights: ReadonlyArray<number> };

type ThumbnailSize = { height: number; width: number };
