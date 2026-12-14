import { join } from 'node:path';
import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image';
import type { BookPage } from '#source/ebook';
import { colorVariant } from '#build/book-assets';
import { rasterSharp } from '#build/image-files';
import { captureImages } from '#build/pdf-printer';
import { renderSvgAtWidth } from '#build/svg-raster';
import { watermarkSvg } from '#build/watermark';
import { OFFER_DRAWING, PageImage, samplePages } from '#source/ebook';

const CENTER_DIVISOR = 2;
const RGB_CHANNEL_COUNT = 3;
const SITE_WEBP_QUALITY = 70;
const a4Viewport = { height: 1123, width: 794 } as const;
const bookPageFrame = { height: 800, width: 566 } as const;
const pageFrame = { height: 500, width: 400 } as const;
const sampleFrame = { height: 800, width: 640 } as const;

export async function writeSiteImages(
  artFolder: string,
  pagesFolder: string,
  samplesFolder: string,
): Promise<void> {
  for (const variant of Object.values(PageImage)) {
    const image = await renderCover(join(artFolder, `${variant}.svg`), pageFrame);
    await rasterSharp(image)
      .webp({ quality: SITE_WEBP_QUALITY })
      .toFile(join(pagesFolder, `${variant}.webp`));
  }
  const sampleVariants = [
    samplePages.flatMap(({ image }) => [image, colorVariant(image)]),
    OFFER_DRAWING,
  ].flat();
  const watermark = Buffer.from(watermarkSvg(sampleFrame));
  for (const variant of sampleVariants) {
    const image = await renderCover(join(artFolder, `${variant}.svg`), sampleFrame);
    await rasterSharp(image)
      .composite([{ input: watermark }])
      .webp({ quality: SITE_WEBP_QUALITY })
      .toFile(join(samplesFolder, `${variant}.webp`));
  }
}

export async function writeBookPageImages(
  pages: ReadonlyArray<BookPageDocument>,
  samplesFolder: string,
  workFolder: string,
): Promise<void> {
  await captureImages(
    pages.map(({ html, page }) => ({
      html,
      name: `page-${page}`,
      pixelRatio: 1,
      pngPath: join(workFolder, `${page}.png`),
      viewport: a4Viewport,
    })),
    workFolder,
  );
  const watermark = Buffer.from(watermarkSvg(bookPageFrame));
  for (const { hasWatermark, page } of pages) {
    const image = sharp(join(workFolder, `${page}.png`)).resize(
      bookPageFrame.width,
      bookPageFrame.height,
      { fit: 'cover' },
    );
    const marked = hasWatermark ? image.composite([{ input: watermark }]) : image;
    await marked.webp({ quality: SITE_WEBP_QUALITY }).toFile(join(samplesFolder, `${page}.webp`));
  }
}

async function renderCover(svgPath: string, frame: CoverFrame): Promise<RasterImage> {
  const first = await renderSvgAtWidth(svgPath, frame.width);
  const rendered =
    first.height < frame.height
      ? await renderSvgAtWidth(svgPath, Math.ceil((frame.width * frame.height) / first.height))
      : first;
  const left = Math.floor((rendered.width - frame.width) / CENTER_DIVISOR);
  const top = Math.floor((rendered.height - frame.height) / CENTER_DIVISOR);
  const cropped = new Uint8Array(frame.width * frame.height * RGB_CHANNEL_COUNT);
  const rowLength = frame.width * RGB_CHANNEL_COUNT;
  for (let row = 0; row < frame.height; row += 1) {
    const start = ((top + row) * rendered.width + left) * RGB_CHANNEL_COUNT;
    cropped.set(rendered.pixels.subarray(start, start + rowLength), row * rowLength);
  }
  return {
    channelCount: RGB_CHANNEL_COUNT,
    height: frame.height,
    pixels: cropped,
    width: frame.width,
  };
}

export type BookPageDocument = { hasWatermark: boolean; html: string; page: BookPage };

type CoverFrame = { height: number; width: number };
