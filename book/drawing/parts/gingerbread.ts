import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { cycleItem } from '#drawing/kit/list.ts';
import { circle } from '#drawing/kit/path.ts';
import { cuteEye, smile } from '#drawing/parts/face.ts';

const buttonColors = [Color.RED, Color.GREEN, Color.GOLD] as const;

export function gingerbread(drawing: Drawing, options: GingerbreadOptions): void {
  const fill = options.fill ?? Color.BROWN;
  const shade = options.shade ?? Color.BROWN_SHADE;
  drawing.group({ left: options.centerX, scale: options.size ?? 1, top: options.top }, () => {
    drawing.shape(
      'M0 0C30 0 44 22 40 48C60 50 84 52 86 70C88 86 66 88 50 84C52 104 58 128 70 150C78 168 56 180 42 168C30 156 16 140 0 128C-16 140 -30 156 -42 168C-56 180 -78 168 -70 150C-58 128 -52 104 -50 84C-66 88 -88 86 -86 70C-84 52 -60 50 -40 48C-44 22 -30 0 0 0Z',
      { fill, shades: [{ fill: shade, path: 'M20 -10L100 -10L100 190L20 190Z' }] },
    );
    drawing.line(
      'M-78 64Q-72 72 -78 80M78 64Q72 72 78 80M-58 150Q-50 156 -56 166M58 150Q50 156 56 166',
      { color: Color.WHITE, colorWidth: 5, lineWidth: 3.5 },
    );
    cuteEye(drawing, { centerX: -12, centerY: 24, radiusX: 5, radiusY: 7 });
    cuteEye(drawing, { centerX: 12, centerY: 24, radiusX: 5, radiusY: 7 });
    smile(drawing, { centerX: 0, centerY: 34, depth: 7, halfWidth: 10, strokeWidth: 4 });
    for (const buttonY of [66, 90, 112] as const) {
      drawing.shape(circle(0, buttonY, 7), {
        colorWidth: 3.5,
        fill: cycleItem(buttonColors, Math.floor(buttonY / 20)),
        lineWidth: 3,
      });
    }
    drawing.shape('M-12 52L0 58L12 52L12 64L0 58L-12 64Z', {
      colorWidth: 3.5,
      fill: Color.RED,
      lineWidth: 3,
    });
  });
}

export type GingerbreadOptions = {
  centerX: number;
  fill?: string;
  shade?: string;
  size?: number;
  top: number;
};
