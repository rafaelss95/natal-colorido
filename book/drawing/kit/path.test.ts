import { expect, test } from 'vitest';
import type { Point } from '#drawing/kit/path';
import {
  circle,
  degreesToRadians,
  ellipse,
  ellipsePoints,
  fixed,
  lens,
  pointedStar,
  polygon,
  radiansToDegrees,
  rectanglePoints,
  roundedPolygon,
  scallopsAlong,
  star,
} from '#drawing/kit/path';
import { EmptyScallopsError } from '#source/errors/empty-scallops-error';

const HALF_TURN_IN_DEGREES = 180;
const CORNER_SHARE = 0.2;
const SCALLOP_BUMP_IN_PIXELS = 3;
const spot = { centerX: 10, centerY: 20, radius: 5, radiusX: 6, radiusY: 4 } as const;
const starSpot = {
  centerX: 50,
  centerY: 50,
  innerRadius: 9,
  outerRadius: 20,
  pointCount: 5,
} as const;
const STAR_PATH = [
  'M49.0 32.3Q50.0 30.0 51.0 32.3L54.3 40.4Q55.3 42.7 57.8 42.9L66.5 43.6',
  'Q69.0 43.8 67.1 45.4L60.4 51.2Q58.6 52.8 59.1 55.2L61.2 63.8Q61.8 66.2 59.6 64.9',
  'L52.1 60.3Q50.0 59.0 47.9 60.3L40.4 64.9Q38.2 66.2 38.8 63.8L40.9 55.2',
  'Q41.4 52.8 39.6 51.2L32.9 45.4Q31.0 43.8 33.5 43.6L42.2 42.9Q44.7 42.7 45.7 40.4Z',
].join('');

function pointsFromText(text: string): ReadonlyArray<Point> {
  return text.split(' ').map((pair) => {
    const [pointX = '', pointY = ''] = pair.split(',');
    return [Number(pointX), Number(pointY)] as const;
  });
}

function pointsText(points: ReadonlyArray<Point>): string {
  return points.map(([pointX, pointY]) => `${fixed(pointX)},${fixed(pointY)}`).join(' ');
}

test('circle and ellipse are two relative arcs', () => {
  expect(circle(spot.centerX, spot.centerY, spot.radius)).toBe(
    'M5.0 20.0a5.0 5.0 0 1 0 10.0 0a5.0 5.0 0 1 0 -10.0 0Z',
  );
  expect(ellipse(spot.centerX, spot.centerY, spot.radiusX, spot.radiusY)).toBe(
    'M4.0 20.0a6.0 4.0 0 1 0 12.0 0a6.0 4.0 0 1 0 -12.0 0Z',
  );
});

test('polygon joins points and roundedPolygon cuts every corner with a curve', () => {
  expect(polygon(pointsFromText('0,0 10,0 5,8'))).toBe('M0.0 0.0L10.0 0.0L5.0 8.0Z');
  expect(roundedPolygon(pointsFromText('0,0 10,0 10,10 0,10'), CORNER_SHARE)).toBe(
    'M0.0 2.0Q0.0 0.0 2.0 0.0L8.0 0.0Q10.0 0.0 10.0 2.0L10.0 8.0Q10.0 10.0 8.0 10.0L2.0 10.0Q0.0 10.0 0.0 8.0Z',
  );
});

test('star rounds a five pointed outline the same way pointedStar does', () => {
  expect(star(starSpot.centerX, starSpot.centerY, starSpot.outerRadius, starSpot.innerRadius)).toBe(
    STAR_PATH,
  );
  expect(pointedStar(starSpot)).toBe(STAR_PATH);
});

test('scallopsAlong bulges between points and can stay open', () => {
  const points = pointsFromText('0,0 10,0 10,10');
  const openPath = 'M0.0 0.0A5.1 5.1 0 0 1 10.0 0.0A5.1 5.1 0 0 1 10.0 10.0';
  expect(scallopsAlong(points, SCALLOP_BUMP_IN_PIXELS)).toBe(`${openPath}A7.2 7.2 0 0 1 0.0 0.0Z`);
  expect(scallopsAlong(points, SCALLOP_BUMP_IN_PIXELS, false)).toBe(openPath);
  expect(() => scallopsAlong([], SCALLOP_BUMP_IN_PIXELS)).toThrow(EmptyScallopsError);
});

test('lens draws a pointed leaf along its angle', () => {
  const leaf = lens({ angle: 30, centerX: 10, centerY: 10, length: 20, width: 4 });
  expect(leaf.path).toBe('M1.3 5.0Q8.0 13.5 18.7 15.0Q12.0 6.5 1.3 5.0Z');
  expect(pointsText([leaf.base, leaf.apex])).toBe('1.3,5.0 18.7,15.0');
});

test('ellipsePoints and rectanglePoints walk around the shape', () => {
  const around = ellipsePoints({ centerX: 0, centerY: 0, count: 4, radiusX: 10, radiusY: 5 });
  expect(pointsText(around)).toBe('10.0,0.0 0.0,5.0 -10.0,0.0 -0.0,-5.0');
  const corners = rectanglePoints({ height: 10, left: 0, step: 10, top: 0, width: 20 });
  expect(pointsText(corners)).toBe('0.0,0.0 10.0,0.0 20.0,0.0 20.0,10.0 10.0,10.0 0.0,10.0');
});

test('angles convert between degrees and radians', () => {
  expect(degreesToRadians(HALF_TURN_IN_DEGREES)).toBe(Math.PI);
  expect(radiansToDegrees(Math.PI)).toBe(HALF_TURN_IN_DEGREES);
});
