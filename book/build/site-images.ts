import { join } from 'node:path';
import type { RasterImage } from '#build/raster-image.ts';
import { colorVariant } from '#build/book-assets.ts';
import { rasterSharp } from '#build/image-files.ts';
import { renderSvgAtWidth } from '#build/svg-raster.ts';
import { watermarkSvg } from '#build/watermark.ts';
import { offerExamples, PageImage, samplePages } from '#source/ebook.ts';

const CENTER_DIVISOR = 2;
const RGB_CHANNEL_COUNT = 3;
const SITE_WEBP_QUALITY = 70;
const pageFrame = { height: 500, width: 400 } as const;
const sampleFrame = { height: 800, width: 640 } as const;

export async function writeSiteImages(
  artFolder: string,
  pagesFolder: string,
  samplesFolder: string,
): Promise<void> {
  for (const page of Object.values(PageImage)) {
    for (const variant of [page, colorVariant(page)]) {
      const image = await renderCover(join(artFolder, `${variant}.svg`), pageFrame);
      await rasterSharp(image)
        .webp({ quality: SITE_WEBP_QUALITY })
        .toFile(join(pagesFolder, `${variant}.webp`));
    }
  }
  const sampleVariants = [
    samplePages.flatMap(({ image }) => [image, colorVariant(image)]),
    offerExamples.map(({ image, isColored }) => (isColored ? colorVariant(image) : image)),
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

type CoverFrame = { height: number; width: number };
