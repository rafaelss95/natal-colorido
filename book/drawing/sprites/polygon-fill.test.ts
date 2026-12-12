import { expect, test } from 'vitest';
import { maskRows, pointsFromText } from '#drawing/sprites/mask-fixture.ts';
import { fillPolygon } from '#drawing/sprites/polygon-fill.ts';

const CANVAS_SIZE_IN_PIXELS = 10;

test('fillPolygon paints the outline and the inside like OpenCV fillPoly', () => {
  const vertices = pointsFromText('1,1 8,2 6,8 2,6');
  expect(maskRows(fillPolygon(CANVAS_SIZE_IN_PIXELS, CANVAS_SIZE_IN_PIXELS, vertices))).toEqual([
    '0000000000',
    '0111100000',
    '0111111110',
    '0111111110',
    '0011111100',
    '0011111100',
    '0011111100',
    '0000111000',
    '0000001000',
    '0000000000',
  ]);
});
