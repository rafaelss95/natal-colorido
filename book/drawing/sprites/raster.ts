import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { Color } from '#drawing/kit/color';

const SCREEN_DENSITY = 72;
const RED_WEIGHT = 4899;
const GREEN_WEIGHT = 9617;
const BLUE_WEIGHT = 1868;
const WEIGHT_SHIFT_IN_BITS = 14;
const WEIGHT_ROUNDING = 8192;
const RGB_CHANNEL_COUNT = 3;

export async function renderSvgFile(filePath: string, width: number): Promise<GrayImage> {
  const folder = mkdtempSync(join(tmpdir(), 'drawing-raster-'));
  const pngPath = join(folder, 'render.png');
  try {
    execFileSync('rsvg-convert', ['-w', String(width), '-b', 'white', '-o', pngPath, filePath]);
    const metadata = await sharp(pngPath).metadata();
    const data = await sharp(pngPath).removeAlpha().raw().toBuffer();
    return grayFromRgb(data, metadata.width, metadata.height);
  } finally {
    rmSync(folder, { force: true, recursive: true });
  }
}

export async function renderSvgText(
  svg: string,
  width: number,
  height: number,
): Promise<GrayImage> {
  const data = await sharp(Buffer.from(svg), { density: SCREEN_DENSITY, limitInputPixels: false })
    .resize(width, height, { fit: 'fill' })
    .flatten({ background: Color.WHITE })
    .removeAlpha()
    .raw()
    .toBuffer();
  return grayFromRgb(data, width, height);
}

function grayFromRgb(data: Uint8Array, width: number, height: number): GrayImage {
  const pixels = new Uint8Array(width * height);
  for (let index = 0; index < pixels.length; index += 1) {
    const offset = index * RGB_CHANNEL_COUNT;
    const [red = 0, green = 0, blue = 0] = data.subarray(offset, offset + RGB_CHANNEL_COUNT);
    const weighted = red * RED_WEIGHT + green * GREEN_WEIGHT + blue * BLUE_WEIGHT + WEIGHT_ROUNDING;
    pixels[index] = weighted >> WEIGHT_SHIFT_IN_BITS;
  }
  return { height, pixels, width };
}

export type GrayImage = { height: number; pixels: Uint8Array; width: number };
