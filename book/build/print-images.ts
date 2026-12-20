import { join } from 'node:path';
import type { DrawingAnalysis } from '#build/drawing-analysis';
import type { RasterImage } from '#build/raster-image';
import { colorVariant } from '#build/book-assets';
import { rasterSharp } from '#build/image-files';
import { solvedImage } from '#build/solved-image';
import { creamBackground, renderPage, whiteBackground } from '#build/svg-raster';

const SOLVED_JPEG_QUALITY = 84;
const THUMBNAIL_JPEG_QUALITY = 88;
const printThumbnailFrame = { height: 450, width: 360 } as const;

export async function writeSolvedImage(
  analysis: DrawingAnalysis,
  line: RasterImage,
  path: string,
): Promise<void> {
  await rasterSharp(solvedImage(analysis, line))
    .resize(printThumbnailFrame.width, printThumbnailFrame.height, { fit: 'fill' })
    .jpeg({ quality: SOLVED_JPEG_QUALITY })
    .toFile(path);
}

export async function writeThumbnails(
  artFolder: string,
  drawingId: string,
  thumbnailFolder: string,
): Promise<void> {
  const variants = [
    { background: whiteBackground, name: drawingId },
    { background: creamBackground, name: colorVariant(drawingId) },
  ] as const;
  for (const { background, name } of variants) {
    const thumbnail = await renderPage(
      join(artFolder, `${name}.svg`),
      printThumbnailFrame,
      background,
    );
    await rasterSharp(thumbnail)
      .jpeg({ quality: THUMBNAIL_JPEG_QUALITY })
      .toFile(join(thumbnailFolder, `${name}.jpg`));
  }
}
