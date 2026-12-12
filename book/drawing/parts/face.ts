import type { Drawing } from '#drawing/kit/drawing.ts';
import type { OvalSpot } from '#drawing/parts/shapes.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse } from '#drawing/kit/path.ts';

export function cheek(drawing: Drawing, { centerX, centerY, radiusX, radiusY }: OvalSpot): void {
  drawing.paint(ellipse(centerX, centerY, radiusX, radiusY), { fill: Color.PINK, opacity: '0.85' });
}

export function cuteEye(drawing: Drawing, { centerX, centerY, radiusX, radiusY }: OvalSpot): void {
  drawing.shape(ellipse(centerX, centerY, radiusX, radiusY), {
    fill: Color.OUTLINE,
    lineFill: Color.OUTLINE,
    stroke: null,
  });
  drawing.paint(circle(centerX + radiusX * 0.35, centerY - radiusY * 0.38, radiusX * 0.38), {
    fill: Color.WHITE,
    isInBothVersions: true,
  });
  drawing.paint(circle(centerX - radiusX * 0.3, centerY + radiusY * 0.35, radiusX * 0.17), {
    fill: Color.WHITE,
    isInBothVersions: true,
  });
}

export function smile(drawing: Drawing, options: SmileOptions): void {
  const { centerX, centerY, halfWidth } = options;
  const depth = options.depth ?? halfWidth * 0.55;
  const strokeWidth = options.strokeWidth ?? 5;
  drawing.line(
    svgPath`M${centerX - halfWidth} ${centerY}Q${centerX} ${centerY + depth} ${centerX + halfWidth} ${centerY}`,
    { colorWidth: strokeWidth, lineWidth: strokeWidth - 0.5 },
  );
}

export type SmileOptions = {
  centerX: number;
  centerY: number;
  depth?: number;
  halfWidth: number;
  strokeWidth?: number;
};
