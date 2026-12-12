import { expect, test } from 'vitest';
import { pillowLanczosResize, pillowThumbnailSize } from '#build/pillow-resize.ts';
import { createRasterImage } from '#build/raster-image.ts';

const GRAY_LEVEL = 180;
const HALF_WIDTH_IN_PIXELS = 360;
const PAGE_HEIGHT_IN_PIXELS = 900;
const PAGE_WIDTH_IN_PIXELS = 720;
const TALL_HEIGHT_IN_PIXELS = 915;

test('fits a tall page inside the frame like the Pillow thumbnail', () => {
  const image = createRasterImage(PAGE_WIDTH_IN_PIXELS, TALL_HEIGHT_IN_PIXELS, 1);
  expect(pillowThumbnailSize(image, PAGE_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS)).toEqual({
    height: 900,
    width: 708,
  });
});

test('leaves an image that already fits at its size', () => {
  const image = createRasterImage(PAGE_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS, 1);
  expect(pillowThumbnailSize(image, PAGE_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS)).toEqual({
    height: 900,
    width: 720,
  });
});

test('keeps a flat color flat when it resamples', () => {
  const image = createRasterImage(PAGE_WIDTH_IN_PIXELS, TALL_HEIGHT_IN_PIXELS, 1);
  image.pixels.fill(GRAY_LEVEL);
  const resized = pillowLanczosResize(image, HALF_WIDTH_IN_PIXELS, PAGE_HEIGHT_IN_PIXELS);
  expect(new Set(resized.pixels)).toEqual(new Set([GRAY_LEVEL]));
  expect({ height: resized.height, width: resized.width }).toEqual({ height: 900, width: 360 });
});
