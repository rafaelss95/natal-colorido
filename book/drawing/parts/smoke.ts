import type { Drawing } from '#drawing/kit/drawing';
import { circle, ellipsePoints, scallopsAlong } from '#drawing/kit/path';

const PUFF_POINT_COUNT = 7;
const PUFF_SHADE_OFFSET_IN_PIXELS = 6;
const PUFF_SQUASH_RATIO = 0.8;

export function smokePuff(drawing: Drawing, puff: SmokePuff, style: SmokeStyle): void {
  const { centerX, centerY, radius } = puff;
  const points = ellipsePoints({
    centerX,
    centerY,
    count: PUFF_POINT_COUNT,
    radiusX: radius,
    radiusY: radius * PUFF_SQUASH_RATIO,
  });
  drawing.shape(scallopsAlong(points, style.bump), {
    colorWidth: 5,
    fill: style.fill,
    lineWidth: 4.5,
    shades: [
      {
        fill: style.shade,
        path: circle(
          centerX + PUFF_SHADE_OFFSET_IN_PIXELS,
          centerY + PUFF_SHADE_OFFSET_IN_PIXELS,
          radius,
        ),
      },
    ],
  });
}

export type SmokePuff = { centerX: number; centerY: number; radius: number };

export type SmokeStyle = { bump: number; fill: string; shade: string };
