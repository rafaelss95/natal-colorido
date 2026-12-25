import { expect, test } from 'vitest';
import { dilateTowardBottomRight, erodeSquare } from '#build/morphology';
import { maskFromRows, maskRows } from '#drawing/sprites/mask-fixture';

test('dilates a pixel toward the right and the bottom like a two by two kernel', () => {
  const mask = maskFromRows(['000', '010', '000']);
  const pixels = dilateTowardBottomRight(mask.pixels, mask);
  expect(maskRows({ ...mask, pixels })).toStrictEqual(['000', '011', '011']);
});

test('erodes with a square and keeps the image border', () => {
  const mask = maskFromRows(['11111', '11111', '11011', '11111', '11111']);
  const pixels = erodeSquare(mask.pixels, mask, 1);
  expect(maskRows({ ...mask, pixels })).toStrictEqual([
    '11111',
    '10001',
    '10001',
    '10001',
    '11111',
  ]);
});
