import type { OverlayOptions } from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { RasterImage } from '#build/raster-image';
import type { Mask } from '#drawing/sprites/mask';
import { colorPoseSvg } from '#build/crispim-mail-assets';
import { rasterSharp } from '#build/image-files';
import { createRasterImage } from '#build/raster-image';
import { renderSvgAtWidth } from '#build/svg-raster';
import { Connectivity, labelComponents } from '#drawing/sprites/components';
import { interior } from '#drawing/sprites/mask';
import { SpriteName } from '#drawing/sprites/sprite';
import { ensureSprites, loadSprite } from '#drawing/sprites/sprite-store';
import { StoryCharacter } from '#source/story-character';

const ALPHA_CHANNEL_INDEX = 3;
const BACKGROUND_MINIMUM_CHANNEL = 215;
const OPAQUE_ALPHA = 255;
const PORTRAIT_WEBP_QUALITY = 82;
const RENDER_WIDTH_IN_PIXELS = 1080;
const RGBA_CHANNEL_COUNT = 4;
const STANDING_HEIGHT_IN_PIXELS = 320;
const CELL_GAP_IN_PIXELS = 8;
const PORTRAIT_HEIGHT_IN_PIXELS = 300;
const POSE_RENDER_DENSITY = 144;
const TRANSPARENT_BACKGROUND = 'transparent';
const characterPortraits = {
  [StoryCharacter.ALGODAO]: {
    art: 'snowman-color',
    crop: { bottom: 690, left: 360, right: 730, top: 190 },
  },
  [StoryCharacter.CRISPIM]: {
    art: 'crispim-color',
    crop: { bottom: 700, left: 120, right: 1000, top: 130 },
  },
  [StoryCharacter.MEL]: {
    art: 'teddy-color',
    crop: { bottom: 740, left: 240, right: 1000, top: 150 },
  },
  [StoryCharacter.PICOLE]: {
    art: 'penguin-color',
    crop: { bottom: 790, left: 350, right: 745, top: 310 },
  },
  [StoryCharacter.RUBI]: {
    art: 'rubi-color',
    crop: { bottom: 880, left: 190, right: 880, top: 170 },
  },
} as const satisfies Readonly<Record<StoryCharacter, CharacterPortrait>>;
const standingPicole = {
  art: 'penguin-color',
  crop: { bottom: 1175, left: 175, right: 905, top: 310 },
  options: {
    backgroundMinimumChannel: 130,
    erased: { bottom: 793, left: 175, right: 345, top: 640 },
  },
} as const;

export function cutOutCharacter(
  image: RasterImage,
  crop: PortraitCrop,
  options: CutOutOptions = {},
): RasterImage {
  const width = crop.right - crop.left;
  const height = crop.bottom - crop.top;
  const character = largestComponent(interior(drawnMask(image, crop, options)));
  const portrait = createRasterImage(width, height, RGBA_CHANNEL_COUNT);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const source = ((crop.top + row) * image.width + crop.left + column) * image.channelCount;
      const target = (row * width + column) * RGBA_CHANNEL_COUNT;
      portrait.pixels.set(image.pixels.subarray(source, source + ALPHA_CHANNEL_INDEX), target);
      portrait.pixels[target + ALPHA_CHANNEL_INDEX] =
        character.pixels[row * width + column] === 1 ? OPAQUE_ALPHA : 0;
    }
  }
  return portrait;
}

export async function writeCharacterPortraits(
  artFolder: string,
  portraitFolder: string,
): Promise<void> {
  mkdirSync(portraitFolder, { recursive: true });
  const cells: OverlayOptions[] = [];
  const places: Partial<Record<StoryCharacter, CastPlace>> = {};
  let left = 0;
  for (const character of Object.values(StoryCharacter)) {
    const { art, crop } = characterPortraits[character];
    const image = await renderSvgAtWidth(join(artFolder, `${art}.svg`), RENDER_WIDTH_IN_PIXELS);
    const figure = await rasterSharp(cutOutCharacter(image, crop)).trim().png().toBuffer();
    const cell = await sharp(figure).resize({ height: PORTRAIT_HEIGHT_IN_PIXELS }).png().toBuffer();
    const { width: cellWidth = 0 } = await sharp(cell).metadata();
    cells.push({ input: cell, left, top: 0 });
    places[character] = { left, width: cellWidth };
    left += cellWidth + CELL_GAP_IN_PIXELS;
  }
  const width = left - CELL_GAP_IN_PIXELS;
  await sharp({
    create: {
      background: TRANSPARENT_BACKGROUND,
      channels: RGBA_CHANNEL_COUNT,
      height: PORTRAIT_HEIGHT_IN_PIXELS,
      width,
    },
  })
    .composite(cells)
    .webp({ alphaQuality: 100, quality: PORTRAIT_WEBP_QUALITY })
    .toFile(join(portraitFolder, 'cast.webp'));
  writeFileSync(
    join(portraitFolder, 'cast.json'),
    castJson({ height: PORTRAIT_HEIGHT_IN_PIXELS, places, width }),
  );
  const scene = await renderSvgAtWidth(
    join(artFolder, `${standingPicole.art}.svg`),
    RENDER_WIDTH_IN_PIXELS,
  );
  await rasterSharp(cutOutCharacter(scene, standingPicole.crop, standingPicole.options))
    .resize({ height: STANDING_HEIGHT_IN_PIXELS })
    .webp({ alphaQuality: 100, quality: PORTRAIT_WEBP_QUALITY })
    .toFile(join(portraitFolder, 'picole-standing.webp'));
  await writeCrispimWithGift(portraitFolder);
}

function castJson({ height, places, width }: CastLayout): string {
  const placeLines = Object.entries(places).map(
    ([character, place]) =>
      `    "${character}": { "left": ${String(place.left)}, "width": ${String(place.width)} }`,
  );
  return [
    '{',
    `  "height": ${String(height)},`,
    '  "places": {',
    placeLines.join(',\n'),
    '  },',
    `  "width": ${String(width)}`,
    '}',
    '',
  ].join('\n');
}

function drawnMask(image: RasterImage, crop: PortraitCrop, options: CutOutOptions): Mask {
  const { backgroundMinimumChannel = BACKGROUND_MINIMUM_CHANNEL, erased = null } = options;
  const width = crop.right - crop.left;
  const height = crop.bottom - crop.top;
  const pixels = new Uint8Array(width * (height + 1)).fill(1);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const sourceColumn = crop.left + column;
      const sourceRow = crop.top + row;
      const offset = (sourceRow * image.width + sourceColumn) * image.channelCount;
      const lightest = Math.min(...image.pixels.subarray(offset, offset + ALPHA_CHANNEL_INDEX));
      const isErased = erased != null && isInsideCrop(erased, sourceColumn, sourceRow);
      pixels[row * width + column] = !isErased && lightest < backgroundMinimumChannel ? 1 : 0;
    }
  }
  return { height: height + 1, pixels, width };
}

function largestComponent(mask: Mask): Mask {
  const { labels } = labelComponents(mask, Connectivity.EDGES);
  const height = mask.height - 1;
  const pixels = new Uint8Array(mask.width * height);
  const areas = new Map<number, number>();
  for (const label of labels.subarray(0, pixels.length)) {
    areas.set(label, (areas.get(label) ?? 0) + 1);
  }
  let largestArea = 0;
  let largestLabel = 0;
  for (const [label, area] of areas) {
    if (label === 0 || area <= largestArea) {
      continue;
    }
    largestArea = area;
    largestLabel = label;
  }
  for (let index = 0; index < pixels.length; index += 1) {
    pixels[index] = largestLabel !== 0 && labels[index] === largestLabel ? 1 : 0;
  }
  return { height, pixels, width: mask.width };
}

async function writeCrispimWithGift(portraitFolder: string): Promise<void> {
  await ensureSprites([SpriteName.CRISPIM_KNEELING_WITH_GIFT]);
  const pose = colorPoseSvg(loadSprite(SpriteName.CRISPIM_KNEELING_WITH_GIFT));
  await sharp(Buffer.from(pose), { density: POSE_RENDER_DENSITY })
    .resize({ height: STANDING_HEIGHT_IN_PIXELS })
    .webp({ alphaQuality: 100, quality: PORTRAIT_WEBP_QUALITY })
    .toFile(join(portraitFolder, 'crispim-with-gift.webp'));
}

function isInsideCrop(crop: PortraitCrop, column: number, row: number): boolean {
  return column >= crop.left && column < crop.right && row >= crop.top && row < crop.bottom;
}

type CastLayout = {
  height: number;
  places: Partial<Record<StoryCharacter, CastPlace>>;
  width: number;
};

type CastPlace = { left: number; width: number };

type CharacterPortrait = { art: string; crop: PortraitCrop };

type CutOutOptions = { backgroundMinimumChannel?: number; erased?: PortraitCrop | null };

type PortraitCrop = { bottom: number; left: number; right: number; top: number };
