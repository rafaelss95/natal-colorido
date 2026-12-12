import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import type { RasterImage } from '#build/raster-image.ts';
import { createRasterImage } from '#build/raster-image.ts';
import { parseHexColor } from '#build/rgb-color.ts';
import { whiteBackground } from '#build/svg-raster.ts';

const BLUE_CHANNEL_INDEX = 2;
const CHANNEL_MAXIMUM = 255;
const RGB_CHANNEL_COUNT = 3;

export function solvedImage(
  { identifiers, palette, regions, size }: DrawingAnalysis,
  line: RasterImage,
): RasterImage {
  const colorsByNumber = new Map(
    palette.map(({ color, number }) => [number, parseHexColor(color)]),
  );
  const regionColors = [
    whiteBackground,
    regions.map(({ number }) => colorsByNumber.get(number) ?? whiteBackground),
  ].flat();
  const image = createRasterImage(size.width, size.height, RGB_CHANNEL_COUNT);
  for (const [pixel, identifier] of identifiers.entries()) {
    const color = regionColors[identifier] ?? whiteBackground;
    const shade = Math.fround((line.pixels[pixel] ?? 0) / CHANNEL_MAXIMUM);
    const offset = pixel * RGB_CHANNEL_COUNT;
    image.pixels[offset] = Math.trunc(Math.fround(color.red * shade));
    image.pixels[offset + 1] = Math.trunc(Math.fround(color.green * shade));
    image.pixels[offset + BLUE_CHANNEL_INDEX] = Math.trunc(Math.fround(color.blue * shade));
  }
  return image;
}
