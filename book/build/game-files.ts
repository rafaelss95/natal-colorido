import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import type { RasterImage } from '#build/raster-image.ts';
import { labeledColorCount } from '#build/drawing-analysis.ts';
import { gameDataJson } from '#build/game-data.ts';
import { rasterSharp, writePng } from '#build/image-files.ts';
import { formatJson } from '#build/json-text.ts';
import { createRasterImage } from '#build/raster-image.ts';
import { regionMapImage } from '#build/region-map.ts';
import { grayscale, renderPage, whiteBackground } from '#build/svg-raster.ts';

const ALPHA_DIVISOR = 200;
const ALPHA_CHANNEL_INDEX = 3;
const BLUE_CHANNEL_INDEX = 2;
const CHANNEL_MAXIMUM = 255;
const INK_BLUE = 20;
const INK_GREEN = 20;
const INK_RED = 26;
const INK_WHITE_LEVEL = 235;
const INK_WEBP_EFFORT = 6;
const INK_WEBP_QUALITY = 90;
const RGBA_CHANNEL_COUNT = 4;
const THUMBNAIL_WEBP_QUALITY = 78;
const inkFrame = { height: 1350, width: 1080 } as const;
const thumbnailFrame = { height: 300, width: 240 } as const;

export function writeColorCounts(
  analyses: ReadonlyMap<string, DrawingAnalysis>,
  gameFolder: string,
): void {
  const counts = Object.fromEntries(
    Array.from(analyses, ([drawingId, analysis]) => [drawingId, labeledColorCount(analysis)]),
  );
  writeFileSync(join(gameFolder, 'color-counts.json'), formatJson(counts));
}

export async function writeGameFiles({
  analysis,
  artFolder,
  drawingId,
  gameFolder,
  thumbnailPath,
}: GameFileSources): Promise<void> {
  writeFileSync(join(gameFolder, `${drawingId}.json`), formatJson(gameDataJson(analysis)));
  await writePng(
    regionMapImage(analysis.identifiers, analysis.size),
    join(gameFolder, `${drawingId}-map.png`),
  );
  const line = grayscale(
    await renderPage(join(artFolder, `${drawingId}.svg`), inkFrame, whiteBackground),
  );
  await rasterSharp(inkImage(line))
    .webp({ effort: INK_WEBP_EFFORT, lossless: true, quality: INK_WEBP_QUALITY })
    .toFile(join(gameFolder, `${drawingId}-ink.webp`));
  await sharp(thumbnailPath)
    .resize(thumbnailFrame.width, thumbnailFrame.height, { fit: 'fill' })
    .webp({ quality: THUMBNAIL_WEBP_QUALITY })
    .toFile(join(gameFolder, `${drawingId}-thumb.webp`));
}

function inkImage(line: RasterImage): RasterImage {
  const ink = createRasterImage(line.width, line.height, RGBA_CHANNEL_COUNT);
  for (const [pixel, level] of line.pixels.entries()) {
    const offset = pixel * RGBA_CHANNEL_COUNT;
    const alpha = Math.floor(((INK_WHITE_LEVEL - level) * CHANNEL_MAXIMUM) / ALPHA_DIVISOR);
    ink.pixels[offset] = INK_RED;
    ink.pixels[offset + 1] = INK_GREEN;
    ink.pixels[offset + BLUE_CHANNEL_INDEX] = INK_BLUE;
    ink.pixels[offset + ALPHA_CHANNEL_INDEX] = Math.min(Math.max(alpha, 0), CHANNEL_MAXIMUM);
  }
  return ink;
}

type GameFileSources = {
  analysis: DrawingAnalysis;
  artFolder: string;
  drawingId: string;
  gameFolder: string;
  thumbnailPath: string;
};
