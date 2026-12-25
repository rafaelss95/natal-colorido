import { expect, test } from 'vitest';
import {
  belowThreshold,
  bounds,
  combine,
  dilate,
  ellipseKernel,
  interior,
  inverse,
} from '#drawing/sprites/mask';
import { maskFromRows, maskRows } from '#drawing/sprites/mask-fixture';

const KERNEL_SIZE_IN_PIXELS = 5;
const DARK_LIMIT = 128;
const JUST_DARK_LEVEL = 127;
const WHITE_LEVEL = 255;
const scattered = maskFromRows([
  '000000001',
  '000000000',
  '000000000',
  '000000000',
  '000010000',
  '000000000',
  '000000000',
  '000000000',
  '000000000',
]);
const ring = maskFromRows(['11111', '10001', '10101', '10001', '11111', '00000']);

test('ellipseKernel matches the OpenCV elliptic structuring element', () => {
  const kernel = ellipseKernel(KERNEL_SIZE_IN_PIXELS);
  expect(maskRows({ height: kernel.size, pixels: kernel.cells, width: kernel.size })).toStrictEqual(
    ['00100', '11111', '11111', '11111', '00100'],
  );
});

test('dilate grows every pixel by the kernel and clips at the edges', () => {
  const grown = dilate(scattered, ellipseKernel(KERNEL_SIZE_IN_PIXELS));
  expect(maskRows(grown)).toStrictEqual([
    '000000111',
    '000000111',
    '000010001',
    '001111100',
    '001111100',
    '001111100',
    '000010000',
    '000000000',
    '000000000',
  ]);
});

test('interior keeps the blocked pixels and what they enclose', () => {
  expect(maskRows(interior(ring))).toStrictEqual([
    '11111',
    '11111',
    '11111',
    '11111',
    '11111',
    '00000',
  ]);
});

test('inverse, combine and bounds work cell by cell', () => {
  const inside = combine(inverse(ring), interior(ring));
  expect(maskRows(inside)).toStrictEqual(['00000', '01110', '01010', '01110', '00000', '00000']);
  expect(bounds(inside)).toStrictEqual({ bottom: 3, left: 1, right: 3, top: 1 });
  expect(bounds(maskFromRows(['000']))).toStrictEqual({ bottom: -1, left: 3, right: -1, top: 1 });
});

test('belowThreshold marks the dark pixels of a gray image', () => {
  const image = {
    height: 1,
    pixels: Uint8Array.of(0, JUST_DARK_LEVEL, DARK_LIMIT, WHITE_LEVEL),
    width: 4,
  };
  expect(maskRows(belowThreshold(image, DARK_LIMIT))).toStrictEqual(['1100']);
});
