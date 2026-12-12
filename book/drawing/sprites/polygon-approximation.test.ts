import { expect, test } from 'vitest';
import { pointsFromText, pointsText } from '#drawing/sprites/mask-fixture.ts';
import { approximatePolygon } from '#drawing/sprites/polygon-approximation.ts';

const staircase = pointsFromText(
  '0,0 1,0 2,1 3,1 4,2 5,2 6,3 6,4 6,5 5,6 4,6 3,7 2,7 1,6 0,5 0,4 0,3 0,2 0,1',
);
const toleranceCases = [
  { expected: '0,0 5,2 6,3 6,5 2,7 0,5', toleranceInPixels: 0.5 },
  { expected: '0,0 5,2 6,5 2,7 0,5', toleranceInPixels: 1 },
  { expected: '0,0 6,5 2,7', toleranceInPixels: 2 },
  { expected: '0,0 6,5 2,7', toleranceInPixels: 3 },
] as const;

test.each(toleranceCases)(
  'approximatePolygon keeps the corners OpenCV keeps within $toleranceInPixels pixels',
  ({ expected, toleranceInPixels }) => {
    expect(pointsText(approximatePolygon(staircase, toleranceInPixels))).toBe(expected);
  },
);
