import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { bookPaths } from '#drawing/book-paths';
import { Color } from '#drawing/kit/color';
import { scriptArguments } from '#drawing/kit/command-line';
import { formatFixed } from '#drawing/kit/number-format';
import { bookPages } from '#drawing/pages';

const COMPARE_WIDTH_IN_PIXELS = 720;
const COMPARE_HEIGHT_IN_PIXELS = 900;
const SCREEN_DENSITY = 72;
const RGB_CHANNEL_COUNT = 3;
const PERCENT_SCALE = 100;
const SHARE_DIGIT_COUNT = 3;
const ROOT_WIDTH_PATTERN = /<svg[^>]*?\swidth="(?<width>[\d.]+)"/u;
const versionSuffixes = ['', '-color'] as const;
const [referenceFolder, ...requestedNames] = scriptArguments();
if (referenceFolder == null) {
  throw new RangeError('Pass the folder with the reference SVG files.');
}
const names = requestedNames.length === 0 ? bookPages.map(({ name }) => name) : requestedNames;
for (const name of names) {
  const shares: string[] = [];
  for (const suffix of versionSuffixes) {
    const fileName = `${name}${suffix}.svg`;
    const ours = await rasterize(readFileSync(join(bookPaths.art, fileName), 'utf8'));
    const theirs = await rasterize(readFileSync(join(referenceFolder, fileName), 'utf8'));
    shares.push(`${formatFixed(differingShare(ours, theirs) * PERCENT_SCALE, SHARE_DIGIT_COUNT)}%`);
  }
  process.stdout.write(`${name}\t${shares.join('\t')}\n`);
}

function differingShare(ours: Uint8Array, theirs: Uint8Array): number {
  const pixelCount = COMPARE_WIDTH_IN_PIXELS * COMPARE_HEIGHT_IN_PIXELS;
  let differingCount = 0;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const offset = pixel * RGB_CHANNEL_COUNT;
    for (let channel = 0; channel < RGB_CHANNEL_COUNT; channel += 1) {
      if (ours[offset + channel] === theirs[offset + channel]) {
        continue;
      }
      differingCount += 1;
      break;
    }
  }
  return differingCount / pixelCount;
}

function rasterize(svg: string): Promise<Uint8Array> {
  const width =
    numberOrNull(ROOT_WIDTH_PATTERN.exec(svg)?.groups?.width) ?? COMPARE_WIDTH_IN_PIXELS;
  const density = (SCREEN_DENSITY * COMPARE_WIDTH_IN_PIXELS) / width;
  return sharp(Buffer.from(svg), { density, limitInputPixels: false })
    .resize(COMPARE_WIDTH_IN_PIXELS, COMPARE_HEIGHT_IN_PIXELS, { fit: 'fill' })
    .flatten({ background: Color.WHITE })
    .removeAlpha()
    .raw()
    .toBuffer();
}
