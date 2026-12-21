import { formatFixed } from '#drawing/kit/number-format';

const HALVING_DIVISOR = 2;
const HALF_TURN_IN_DEGREES = 180;
const RADIANS_PER_DEGREE = Math.PI / HALF_TURN_IN_DEGREES;
const DEGREES_PER_RADIAN = HALF_TURN_IN_DEGREES / Math.PI;
const FULL_TURN_IN_RADIANS = Math.PI + Math.PI;
const STAR_ROUNDING_SHARE = 0.18;
const STAR_POINT_COUNT = 5;
const STAR_ROTATION_IN_DEGREES = -90;
const STAR_SIDES_PER_POINT = 2;
const SCALLOP_SLACK_IN_PIXELS = 0.1;

export function circle(centerX: number, centerY: number, radius: number): string {
  return ellipse(centerX, centerY, radius, radius);
}

export function ellipse(
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
): string {
  const start = `M${fixed(centerX - radiusX)} ${fixed(centerY)}`;
  const radii = `${fixed(radiusX)} ${fixed(radiusY)}`;
  const forward = fixed(radiusX + radiusX);
  const backward = fixed(-(radiusX + radiusX));
  return `${start}a${radii} 0 1 0 ${forward} 0a${radii} 0 1 0 ${backward} 0Z`;
}

export function ellipsePoints(options: EllipsePointsOptions): ReadonlyArray<Point> {
  const { centerX, centerY, count, radiusX, radiusY } = options;
  const points: Point[] = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (FULL_TURN_IN_RADIANS * index) / count;
    points.push([centerX + radiusX * Math.cos(angle), centerY + radiusY * Math.sin(angle)]);
  }
  return points;
}

export function lens(options: LensOptions): LensShape {
  const { angle, centerX, centerY, length, width } = options;
  const radians = angle * RADIANS_PER_DEGREE;
  const unitX = Math.cos(radians);
  const unitY = Math.sin(radians);
  const normalX = -unitY;
  const normalY = unitX;
  const apex: Point = [
    centerX + (unitX * length) / HALVING_DIVISOR,
    centerY + (unitY * length) / HALVING_DIVISOR,
  ];
  const base: Point = [
    centerX - (unitX * length) / HALVING_DIVISOR,
    centerY - (unitY * length) / HALVING_DIVISOR,
  ];
  const sideOne: Point = [centerX + normalX * width, centerY + normalY * width];
  const sideTwo: Point = [centerX - normalX * width, centerY - normalY * width];
  const path = `M${pair(base)}Q${pair(sideOne)} ${pair(apex)}Q${pair(sideTwo)} ${pair(base)}Z`;
  return { apex, base, path };
}

export function polygon(points: ReadonlyArray<Point>): string {
  return `M${points.map((point) => pair(point)).join('L')}Z`;
}

export function rectanglePoints(options: RectanglePointsOptions): ReadonlyArray<Point> {
  const { height, left, step, top, width } = options;
  const columnCount = Math.max(1, roundHalfEven(width / step));
  const rowCount = Math.max(1, roundHalfEven(height / step));
  const points: Point[] = [];
  for (let index = 0; index < columnCount; index += 1) {
    points.push([left + (width * index) / columnCount, top]);
  }
  for (let index = 0; index < rowCount; index += 1) {
    points.push([left + width, top + (height * index) / rowCount]);
  }
  for (let index = 0; index < columnCount; index += 1) {
    points.push([left + width - (width * index) / columnCount, top + height]);
  }
  for (let index = 0; index < rowCount; index += 1) {
    points.push([left, top + height - (height * index) / rowCount]);
  }
  return points;
}

export function roundedPolygon(vertices: ReadonlyArray<Point>, amount: number): string {
  const parts: string[] = [];
  for (const [index, current] of vertices.entries()) {
    const [previousX, previousY] = vertices.at(index - 1) ?? current;
    const [followingX, followingY] = vertices[(index + 1) % vertices.length] ?? current;
    const [currentX, currentY] = current;
    const start: Point = [
      currentX + (previousX - currentX) * amount,
      currentY + (previousY - currentY) * amount,
    ];
    const end: Point = [
      currentX + (followingX - currentX) * amount,
      currentY + (followingY - currentY) * amount,
    ];
    const command = index === 0 ? 'M' : 'L';
    parts.push(`${command}${pair(start)}Q${pair(current)} ${pair(end)}`);
  }
  return `${parts.join('')}Z`;
}

export function scallopsAlong(points: ReadonlyArray<Point>, bump: number, isClosed = true): string {
  const [first] = points;
  if (first == null) {
    throw new EmptyScallopsError();
  }
  const sequence = isClosed ? [...points, first] : points;
  let path = `M${pair(first)}`;
  for (let index = 1; index < sequence.length; index += 1) {
    const [startX, startY] = sequence[index - 1] ?? first;
    const [endX, endY] = sequence[index] ?? first;
    const distance = Math.hypot(endX - startX, endY - startY);
    const radius = fixed(Math.max(distance / HALVING_DIVISOR + SCALLOP_SLACK_IN_PIXELS, bump));
    path += `A${radius} ${radius} 0 0 1 ${fixed(endX)} ${fixed(endY)}`;
  }
  return isClosed ? `${path}Z` : path;
}

export function star(
  centerX: number,
  centerY: number,
  outerRadius: number,
  innerRadius: number,
): string {
  return pointedStar({ centerX, centerY, innerRadius, outerRadius, pointCount: STAR_POINT_COUNT });
}

export function pointedStar(options: StarOptions): string {
  const { centerX, centerY, innerRadius, outerRadius, pointCount } = options;
  const vertices: Point[] = [];
  for (let index = 0; index < pointCount * STAR_SIDES_PER_POINT; index += 1) {
    const radius = index % STAR_SIDES_PER_POINT === 0 ? outerRadius : innerRadius;
    const degrees = STAR_ROTATION_IN_DEGREES + (index * HALF_TURN_IN_DEGREES) / pointCount;
    const angle = degrees * RADIANS_PER_DEGREE;
    vertices.push([centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle)]);
  }
  return roundedPolygon(vertices, STAR_ROUNDING_SHARE);
}

export function degreesToRadians(degrees: number): number {
  return degrees * RADIANS_PER_DEGREE;
}

export function radiansToDegrees(radians: number): number {
  return radians * DEGREES_PER_RADIAN;
}

export function fixed(value: number): string {
  return formatFixed(value, 1);
}

function pair([pointX, pointY]: Point): string {
  return `${fixed(pointX)} ${fixed(pointY)}`;
}

function roundHalfEven(value: number): number {
  const lower = Math.floor(value);
  const fraction = value - lower;
  if (fraction !== 1 / HALVING_DIVISOR) {
    return Math.round(value);
  }
  return lower % HALVING_DIVISOR === 0 ? lower : lower + 1;
}

export class EmptyScallopsError extends Error {
  constructor() {
    super('Scallops need at least one point to follow.');
    this.name = 'EmptyScallopsError';
  }
}

export type EllipsePointsOptions = {
  centerX: number;
  centerY: number;
  count: number;
  radiusX: number;
  radiusY: number;
};

export type LensOptions = {
  angle: number;
  centerX: number;
  centerY: number;
  length: number;
  width: number;
};

export type LensShape = { apex: Point; base: Point; path: string };

export type Point = readonly [number, number];

export type RectanglePointsOptions = {
  height: number;
  left: number;
  step: number;
  top: number;
  width: number;
};

export type StarOptions = {
  centerX: number;
  centerY: number;
  innerRadius: number;
  outerRadius: number;
  pointCount: number;
};
