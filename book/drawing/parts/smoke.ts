import type { Drawing } from '#drawing/kit/drawing';
import type { CircleSpot } from '#drawing/parts/shapes';
import { circle, ellipsePoints, scallopsAlong } from '#drawing/kit/path';

export enum SmokeColor {
  PUFF = '#e3e8ee',
  PUFF_SHADE = '#cfd6df',
}

const PUFF_POINT_COUNT = 7;
const PUFF_SHADE_OFFSET_IN_PIXELS = 6;
const PUFF_SQUASH_RATIO = 0.8;

export function puffOutline({ centerX, centerY, radius }: CircleSpot, bump: number): string {
  const points = ellipsePoints({
    centerX,
    centerY,
    count: PUFF_POINT_COUNT,
    radiusX: radius,
    radiusY: radius * PUFF_SQUASH_RATIO,
  });
  return scallopsAlong(points, bump);
}

export function smokePuff(drawing: Drawing, puff: CircleSpot, bump: number): void {
  const { centerX, centerY, radius } = puff;
  drawing.shape(puffOutline(puff, bump), {
    colorWidth: 5,
    fill: SmokeColor.PUFF,
    lineWidth: 4.5,
    shades: [
      {
        fill: SmokeColor.PUFF_SHADE,
        path: circle(
          centerX + PUFF_SHADE_OFFSET_IN_PIXELS,
          centerY + PUFF_SHADE_OFFSET_IN_PIXELS,
          radius,
        ),
      },
    ],
  });
}
