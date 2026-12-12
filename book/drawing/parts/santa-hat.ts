import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { circle, ellipsePoints, scallopsAlong } from '#drawing/kit/path.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';

const brim = { height: 34, left: -82, top: -18, width: 164 } as const;

export function santaHat(drawing: Drawing, options: SantaHatOptions): void {
  const placement = {
    left: options.centerX,
    rotation: options.tilt ?? -8,
    scale: options.width / 160,
    top: options.brimY,
  };
  drawing.group(placement, () => {
    drawing.shape('M-72 0C-70 -74 -20 -104 30 -98C70 -94 100 -74 116 -44L96 -14Z', {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: 'M40 -114L130 -114L130 -4L40 -4Z' }],
    });
    drawing.shape(rectangle(brim, 0.45), {
      fill: Color.WHITE,
      shades: [{ fill: Color.ICING_SHADE, path: rightShade(brim, 0.3) }],
    });
    const pompom = ellipsePoints({
      centerX: 118,
      centerY: -44,
      count: 8,
      radiusX: 24,
      radiusY: 22,
    });
    drawing.shape(scallopsAlong(pompom, 8), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
      shades: [{ fill: Color.ICING_SHADE, path: circle(124, -38, 22) }],
    });
  });
}

export type SantaHatOptions = { brimY: number; centerX: number; tilt?: number; width: number };
