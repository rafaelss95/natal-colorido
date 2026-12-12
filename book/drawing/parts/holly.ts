import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, lens } from '#drawing/kit/path.ts';

const leaves = [
  { angle: -160, offset: -30 },
  { angle: -20, offset: 30 },
] as const;
const berries = [
  { centerX: -9, centerY: -10 },
  { centerX: 9, centerY: -10 },
  { centerX: 0, centerY: 4 },
] as const;

export function holly(drawing: Drawing, options: HollyOptions): void {
  const placement = {
    left: options.centerX,
    rotation: options.angle ?? 0,
    scale: options.size ?? 1,
    top: options.centerY,
  };
  drawing.group(placement, () => {
    for (const { angle, offset } of leaves) {
      const { path } = lens({ angle, centerX: offset, centerY: 0, length: 64, width: 18 });
      drawing.shape(path, {
        colorWidth: 5,
        fill: Color.GREEN,
        lineWidth: 4.5,
        shades: [{ fill: Color.GREEN_SHADE, path: 'M-60 0L60 0L60 30L-60 30Z' }],
      });
      const direction = offset < 0 ? 1 : -1;
      drawing.line(svgPath`M${offset - 24 * direction} 0L${offset + 24 * direction} 0`, {
        color: Color.GREEN_SHADE,
        colorWidth: 3,
        lineWidth: 2.5,
      });
    }
    for (const { centerX, centerY } of berries) {
      drawing.shape(circle(centerX, centerY, 10), {
        colorWidth: 4.5,
        fill: Color.RED,
        lineWidth: 4,
        shades: [{ fill: Color.RED_SHADE, path: circle(centerX + 3, centerY + 3, 9) }],
      });
      drawing.paint(circle(centerX - 3, centerY - 3, 2.5), { fill: Color.WHITE });
    }
  });
}

export type HollyOptions = { angle?: number; centerX: number; centerY: number; size?: number };
