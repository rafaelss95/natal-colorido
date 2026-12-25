import { expect, test } from 'vitest';
import { ContourMode, contourArea, findContours } from '#drawing/sprites/contours';
import { maskFromRows, pointsFromText, pointsText } from '#drawing/sprites/mask-fixture';

const CONTOUR_AREA_IN_PIXELS = 29.5;
const framedIsland = maskFromRows([
  '00000000000000',
  '00000000000000',
  '00111111111100',
  '00111111111100',
  '00111000011100',
  '00111011011100',
  '00111011011100',
  '00111000011100',
  '00111111111100',
  '00111111111100',
  '00000000000000',
  '00000000000000',
]);
const OUTER_TEXT = [
  '2,2 2,3 2,4 2,5 2,6 2,7 2,8 2,9 3,9 4,9 5,9 6,9 7,9 8,9 9,9 10,9 11,9',
  '11,8 11,7 11,6 11,5 11,4 11,3 11,2 10,2 9,2 8,2 7,2 6,2 5,2 4,2 3,2',
].join(' ');
const HOLE_TEXT = '4,4 5,3 6,3 7,3 8,3 9,4 9,5 9,6 9,7 8,8 7,8 6,8 5,8 4,7 4,6 4,5';
const ISLAND_TEXT = '6,5 6,6 7,6 7,5';
const STAIRCASE_TEXT =
  '0,0 1,0 2,1 3,1 4,2 5,2 6,3 6,4 6,5 5,6 4,6 3,7 2,7 1,6 0,5 0,4 0,3 0,2 0,1';

test('the two level mode lists every outer border followed by its holes like OpenCV', () => {
  const contours = findContours(framedIsland, ContourMode.TWO_LEVEL);
  expect(contours.map((contour) => pointsText(contour))).toStrictEqual([
    ISLAND_TEXT,
    OUTER_TEXT,
    HOLE_TEXT,
  ]);
});

test('the external mode keeps only the outer borders', () => {
  const contours = findContours(framedIsland, ContourMode.EXTERNAL);
  expect(contours.map((contour) => pointsText(contour))).toStrictEqual([OUTER_TEXT]);
});

test('contourArea measures the enclosed area with the shoelace formula', () => {
  expect(contourArea(pointsFromText(STAIRCASE_TEXT))).toBe(CONTOUR_AREA_IN_PIXELS);
  expect(contourArea([])).toBe(0);
});
