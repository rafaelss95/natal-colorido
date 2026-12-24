import type { Drawing } from '#drawing/kit/drawing';
import type { OvalSpot } from '#drawing/parts/shapes';
import { Color } from '#drawing/kit/color';
import { circle, ellipse } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';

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

export function smile(drawing: Drawing, top: number, depth: number): void {
  drawing.line(svgPath`M-10 ${top}Q0 ${top + depth} 10 ${top}`, { colorWidth: 4, lineWidth: 3.5 });
}
