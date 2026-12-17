import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { RasterImage } from '#build/raster-image';
import type { Mask } from '#drawing/sprites/mask';
import { rasterSharp } from '#build/image-files';
import { createRasterImage } from '#build/raster-image';
import { renderSvgAtWidth } from '#build/svg-raster';
import { Connectivity, labelComponents } from '#drawing/sprites/components';
import { interior } from '#drawing/sprites/mask';
import { StoryCharacter } from '#source/story-character';

const ALPHA_CHANNEL_INDEX = 3;
const BACKGROUND_MINIMUM_CHANNEL = 215;
const OPAQUE_ALPHA = 255;
const PORTRAIT_WEBP_QUALITY = 82;
const RENDER_WIDTH_IN_PIXELS = 1080;
const RGBA_CHANNEL_COUNT = 4;
const portraitFrame = { height: 300, width: 360 } as const;
const TRANSPARENT_BACKGROUND = 'transparent';
const characterPortraits = [
  {
    art: 'snowman-color',
    character: StoryCharacter.ALGODAO,
    crop: { bottom: 690, left: 360, right: 730, top: 190 },
  },
  {
    art: 'crispim-color',
    character: StoryCharacter.CRISPIM,
    crop: { bottom: 700, left: 120, right: 1000, top: 130 },
  },
  {
    art: 'teddy-color',
    character: StoryCharacter.MEL,
    crop: { bottom: 740, left: 240, right: 1000, top: 150 },
  },
  {
    art: 'penguin-color',
    character: StoryCharacter.PICOLE,
    crop: { bottom: 790, left: 350, right: 745, top: 310 },
  },
  {
    art: 'rubi-color',
    character: StoryCharacter.RUBI,
    crop: { bottom: 880, left: 190, right: 880, top: 170 },
  },
] as const satisfies ReadonlyArray<CharacterPortrait>;

export function cutOutCharacter(image: RasterImage, crop: PortraitCrop): RasterImage {
  const width = crop.right - crop.left;
  const height = crop.bottom - crop.top;
  const character = largestComponent(interior(drawnMask(image, crop)));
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
  for (const { art, character, crop } of characterPortraits) {
    const image = await renderSvgAtWidth(join(artFolder, `${art}.svg`), RENDER_WIDTH_IN_PIXELS);
    await rasterSharp(cutOutCharacter(image, crop))
      .resize(portraitFrame.width, portraitFrame.height, {
        background: TRANSPARENT_BACKGROUND,
        fit: 'contain',
        position: 'bottom',
      })
      .webp({ alphaQuality: 100, quality: PORTRAIT_WEBP_QUALITY })
      .toFile(join(portraitFolder, `${character}.webp`));
  }
}

function drawnMask(image: RasterImage, crop: PortraitCrop): Mask {
  const width = crop.right - crop.left;
  const height = crop.bottom - crop.top;
  const pixels = new Uint8Array(width * (height + 1)).fill(1);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const offset = ((crop.top + row) * image.width + crop.left + column) * image.channelCount;
      const lightest = Math.min(...image.pixels.subarray(offset, offset + ALPHA_CHANNEL_INDEX));
      pixels[row * width + column] = lightest < BACKGROUND_MINIMUM_CHANNEL ? 1 : 0;
    }
  }
  return { height: height + 1, pixels, width };
}

function largestComponent(mask: Mask): Mask {
  const { areas, labels } = labelComponents(mask, Connectivity.EDGES);
  let largestArea = 0;
  let largestLabel = 0;
  for (const [label, area] of areas.entries()) {
    if (label === 0 || area <= largestArea) {
      continue;
    }
    largestArea = area;
    largestLabel = label;
  }
  const height = mask.height - 1;
  const pixels = new Uint8Array(mask.width * height);
  for (let index = 0; index < pixels.length; index += 1) {
    pixels[index] = labels[index] === largestLabel ? 1 : 0;
  }
  return { height, pixels, width: mask.width };
}

type CharacterPortrait = { art: string; character: StoryCharacter; crop: PortraitCrop };

type PortraitCrop = { bottom: number; left: number; right: number; top: number };
