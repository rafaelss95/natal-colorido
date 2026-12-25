import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DrawingAnalysis } from '#build/drawing-analysis';
import type { RasterImage } from '#build/raster-image';
import { gameDataModule } from '#build/game-data';
import { rasterSharp } from '#build/image-files';
import { createRasterImage } from '#build/raster-image';
import { regionMapImage } from '#build/region-map';
import { grayscale, renderPage, whiteBackground } from '#build/svg-raster';
import { gameThumbnailFrame } from '#source/game-thumbnail';

const ALPHA_DIVISOR = 200;
const ALPHA_CHANNEL_INDEX = 3;
const BLUE_CHANNEL_INDEX = 2;
const CHANNEL_MAXIMUM = 255;
const INK_BLUE = 20;
const INK_GREEN = 20;
const INK_RED = 26;
const INK_LEVEL_COUNT = 16;
const INK_WHITE_LEVEL = 235;
const RGBA_CHANNEL_COUNT = 4;
const THUMBNAIL_LEVEL_COUNT = 10;
const inkFrame = { height: 1350, width: 1080 } as const;
const losslessWebp = { effort: 6, lossless: true, quality: 90 } as const;

export async function writeGameFiles({
  analysis,
  artFolder,
  drawingId,
  gameFolder,
}: GameFileSources): Promise<void> {
  const drawingFolder = join(gameFolder, drawingId);
  mkdirSync(drawingFolder, { recursive: true });
  writeFileSync(join(drawingFolder, 'data.ts'), gameDataModule(analysis));
  await rasterSharp(regionMapImage(analysis.identifiers, analysis.size))
    .webp(losslessWebp)
    .toFile(join(drawingFolder, 'map.webp'));
  const artPath = join(artFolder, `${drawingId}.svg`);
  const line = grayscale(await renderPage(artPath, inkFrame, whiteBackground));
  await rasterSharp(inkImage(line)).webp(losslessWebp).toFile(join(drawingFolder, 'lines.webp'));
  const thumbnail = grayscale(await renderPage(artPath, gameThumbnailFrame, whiteBackground));
  const pixels = thumbnail.pixels.map((level) => roundedLevel(level, THUMBNAIL_LEVEL_COUNT));
  await rasterSharp({ ...thumbnail, pixels })
    .webp(losslessWebp)
    .toFile(join(drawingFolder, 'thumbnail.webp'));
}

function inkImage(line: RasterImage): RasterImage {
  const ink = createRasterImage(line.width, line.height, RGBA_CHANNEL_COUNT);
  for (const [pixel, level] of line.pixels.entries()) {
    const offset = pixel * RGBA_CHANNEL_COUNT;
    const alpha = Math.floor(((INK_WHITE_LEVEL - level) * CHANNEL_MAXIMUM) / ALPHA_DIVISOR);
    ink.pixels[offset] = INK_RED;
    ink.pixels[offset + 1] = INK_GREEN;
    ink.pixels[offset + BLUE_CHANNEL_INDEX] = INK_BLUE;
    ink.pixels[offset + ALPHA_CHANNEL_INDEX] = roundedLevel(
      Math.min(Math.max(alpha, 0), CHANNEL_MAXIMUM),
      INK_LEVEL_COUNT,
    );
  }
  return ink;
}

export function roundedLevel(level: number, levelCount: number): number {
  const step = CHANNEL_MAXIMUM / (levelCount - 1);
  return Math.round(Math.round(level / step) * step);
}

type GameFileSources = {
  analysis: DrawingAnalysis;
  artFolder: string;
  drawingId: string;
  gameFolder: string;
};
