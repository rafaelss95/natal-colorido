import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image.ts';
import type { RgbColor } from '#build/rgb-color.ts';
import { pillowLanczosResize, pillowThumbnailSize } from '#build/pillow-resize.ts';
import { createRasterImage } from '#build/raster-image.ts';

const BLUE_CHANNEL_INDEX = 2;
const CENTER_DIVISOR = 2;
const GRAY_BLUE_WEIGHT = 7471;
const GRAY_GREEN_WEIGHT = 38_470;
const GRAY_RED_WEIGHT = 19_595;
const GRAY_ROUNDING = 32_768;
const GRAY_SHIFT = 16;
const RGB_CHANNEL_COUNT = 3;
const SVG_DENSITY = 144;
export const creamBackground = { blue: 224, green: 244, red: 255 } as const;
export const whiteBackground = { blue: 255, green: 255, red: 255 } as const;

export function grayscale(image: RasterImage): RasterImage {
  const gray = createRasterImage(image.width, image.height, 1);
  for (let pixel = 0; pixel < gray.pixels.length; pixel += 1) {
    const offset = pixel * RGB_CHANNEL_COUNT;
    gray.pixels[pixel] =
      ((image.pixels[offset] ?? 0) * GRAY_RED_WEIGHT +
        (image.pixels[offset + 1] ?? 0) * GRAY_GREEN_WEIGHT +
        (image.pixels[offset + BLUE_CHANNEL_INDEX] ?? 0) * GRAY_BLUE_WEIGHT +
        GRAY_ROUNDING) >>
      GRAY_SHIFT;
  }
  return gray;
}

export async function renderPage(
  svgPath: string,
  page: PageFrame,
  background: RgbColor,
): Promise<RasterImage> {
  const rendered = await renderSvgAtWidth(svgPath, page.width);
  if (rendered.width === page.width && rendered.height === page.height) {
    return rendered;
  }
  const fitted = pillowThumbnailSize(rendered, page.width, page.height);
  const resized = pillowLanczosResize(rendered, fitted.width, fitted.height);
  return pasteCentered(resized, page, background);
}

export async function renderSvgAtWidth(svgPath: string, width: number): Promise<RasterImage> {
  const image = sharp(svgPath, { density: SVG_DENSITY, limitInputPixels: false });
  const metadata = await image.metadata();
  const height = Math.round((width * metadata.height) / metadata.width);
  const data = await image
    .resize(width, height, { fit: 'fill' })
    .flatten({ background: 'white' })
    .raw()
    .toBuffer();
  return {
    channelCount: data.length / (width * height),
    height,
    pixels: new Uint8Array(data.buffer, data.byteOffset, data.length),
    width,
  };
}

function pasteCentered(image: RasterImage, page: PageFrame, background: RgbColor): RasterImage {
  const canvas = createRasterImage(page.width, page.height, RGB_CHANNEL_COUNT);
  for (let pixel = 0; pixel < page.width * page.height; pixel += 1) {
    canvas.pixels[pixel * RGB_CHANNEL_COUNT] = background.red;
    canvas.pixels[pixel * RGB_CHANNEL_COUNT + 1] = background.green;
    canvas.pixels[pixel * RGB_CHANNEL_COUNT + BLUE_CHANNEL_INDEX] = background.blue;
  }
  const left = Math.floor((page.width - image.width) / CENTER_DIVISOR);
  const top = Math.floor((page.height - image.height) / CENTER_DIVISOR);
  const rowLength = image.width * RGB_CHANNEL_COUNT;
  for (let row = 0; row < image.height; row += 1) {
    const source = image.pixels.subarray(row * rowLength, (row + 1) * rowLength);
    canvas.pixels.set(source, ((top + row) * page.width + left) * RGB_CHANNEL_COUNT);
  }
  return canvas;
}

type PageFrame = { height: number; width: number };
