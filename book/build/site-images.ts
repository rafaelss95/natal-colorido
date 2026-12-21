import type { OverlayOptions, Sharp } from 'sharp';
import { join } from 'node:path';
import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image';
import type { BookPage } from '#source/ebook';
import { colorVariant } from '#build/book-assets';
import { rasterSharp } from '#build/image-files';
import { captureImages } from '#build/pdf-printer';
import { renderSvgAtWidth } from '#build/svg-raster';
import { watermarkSvg } from '#build/watermark';
import { PageImage, samplePages } from '#source/ebook';

const CENTER_DIVISOR = 2;
const GALLERY_MARGIN_IN_PIXELS = 40;
const RGB_CHANNEL_COUNT = 3;
const SAMPLE_FRAME_MARGIN_IN_PIXELS = 24;
const SAMPLE_FRAME_RADIUS_IN_PIXELS = 16;
const SAMPLE_FRAME_STROKE_IN_PIXELS = 2;
const SITE_WEBP_QUALITY = 70;
const TRIM_THRESHOLD = 12;
const a4Viewport = { height: 1123, width: 794 } as const;
const FRAME_INK = '#1b1b1b';
const galleryFrame = { height: 800, width: 600 } as const;
const pageFrame = { height: 500, width: 400 } as const;
const sampleFrame = { height: 800, width: 640 } as const;
const WHITE_BACKGROUND = 'white';

export enum PageFit {
  BLEED = 'bleed',
  FRAMED = 'framed',
}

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
  const sampleVariants = samplePages.flatMap(({ image }) => [image, colorVariant(image)]);
  const watermark = Buffer.from(watermarkSvg(sampleFrame));
  for (const variant of sampleVariants) {
    const layers = await framedSampleLayers(join(artFolder, `${variant}.svg`));
    await sharp({
      create: {
        background: WHITE_BACKGROUND,
        channels: RGB_CHANNEL_COUNT,
        height: sampleFrame.height,
        width: sampleFrame.width,
      },
    })
      .composite([...layers, { input: watermark }])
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
  const watermark = Buffer.from(watermarkSvg(galleryFrame));
  for (const { fit, page } of pages) {
    const sample = await samplePage(join(workFolder, `${page}.png`), fit, watermark);
    await sample.webp({ quality: SITE_WEBP_QUALITY }).toFile(join(samplesFolder, `${page}.webp`));
  }
}

async function samplePage(path: string, fit: PageFit, watermark: Buffer): Promise<Sharp> {
  switch (fit) {
    case PageFit.BLEED:
      return sharp(path).resize(galleryFrame.width, galleryFrame.height, { fit: 'cover' });
    case PageFit.FRAMED: {
      const framed = await framedPage(path);
      return framed.composite([{ input: watermark }]);
    }
  }
}

async function framedPage(input: Buffer | string): Promise<Sharp> {
  const trimmed = await sharp(input)
    .flatten({ background: WHITE_BACKGROUND })
    .trim({ background: WHITE_BACKGROUND, threshold: TRIM_THRESHOLD })
    .toBuffer();
  const fitted = await sharp(trimmed)
    .resize(
      galleryFrame.width - GALLERY_MARGIN_IN_PIXELS * CENTER_DIVISOR,
      galleryFrame.height - GALLERY_MARGIN_IN_PIXELS * CENTER_DIVISOR,
      { fit: 'inside' },
    )
    .toBuffer();
  const { height = 0, width = 0 } = await sharp(fitted).metadata();
  const horizontal = galleryFrame.width - width;
  const vertical = galleryFrame.height - height;
  const left = Math.floor(horizontal / CENTER_DIVISOR);
  const top = Math.floor(vertical / CENTER_DIVISOR);
  return sharp(fitted).extend({
    background: WHITE_BACKGROUND,
    bottom: vertical - top,
    left,
    right: horizontal - left,
    top,
  });
}

async function framedSampleLayers(svgPath: string): Promise<ReadonlyArray<OverlayOptions>> {
  const width = sampleFrame.width - SAMPLE_FRAME_MARGIN_IN_PIXELS * CENTER_DIVISOR;
  const height = Math.round((width * sampleFrame.height) / sampleFrame.width);
  const top = Math.floor((sampleFrame.height - height) / CENTER_DIVISOR);
  const radius = String(SAMPLE_FRAME_RADIUS_IN_PIXELS);
  const halfStroke = SAMPLE_FRAME_STROKE_IN_PIXELS / CENTER_DIVISOR;
  const mask = `<svg height="${String(height)}" width="${String(width)}" xmlns="http://www.w3.org/2000/svg"><rect fill="white" height="${String(height)}" rx="${radius}" width="${String(width)}"/></svg>`;
  const border = `<svg height="${String(sampleFrame.height)}" width="${String(sampleFrame.width)}" xmlns="http://www.w3.org/2000/svg"><rect fill="none" height="${String(height - SAMPLE_FRAME_STROKE_IN_PIXELS)}" rx="${radius}" stroke="${FRAME_INK}" stroke-width="${String(SAMPLE_FRAME_STROKE_IN_PIXELS)}" width="${String(width - SAMPLE_FRAME_STROKE_IN_PIXELS)}" x="${String(SAMPLE_FRAME_MARGIN_IN_PIXELS + halfStroke)}" y="${String(top + halfStroke)}"/></svg>`;
  const art = await renderCover(svgPath, { height, width });
  const rounded = await rasterSharp(art)
    .ensureAlpha()
    .composite([{ blend: 'dest-in', input: Buffer.from(mask) }])
    .png()
    .toBuffer();
  return [
    { input: rounded, left: SAMPLE_FRAME_MARGIN_IN_PIXELS, top },
    { input: Buffer.from(border) },
  ];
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

export type BookPageDocument = { fit: PageFit; html: string; page: BookPage };

type CoverFrame = { height: number; width: number };
