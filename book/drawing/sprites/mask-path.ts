import type { ContourMode } from '#drawing/sprites/contours';
import type { Mask } from '#drawing/sprites/mask';
import { formatFixed } from '#drawing/kit/number-format';
import { contourArea, findContours } from '#drawing/sprites/contours';
import { approximatePolygon } from '#drawing/sprites/polygon-approximation';

const COORDINATE_DIGIT_COUNT = 2;

export function maskPath(mask: Mask, options: MaskPathOptions): string {
  const parts: string[] = [];
  for (const contourPoints of findContours(mask, options.mode)) {
    if (contourArea(contourPoints) < options.minimumArea) {
      continue;
    }
    const points = approximatePolygon(contourPoints, options.epsilon).map(({ column, row }) => {
      const pointX = formatFixed(column / options.scale + options.offsetX, COORDINATE_DIGIT_COUNT);
      const pointY = formatFixed(row / options.scale + options.offsetY, COORDINATE_DIGIT_COUNT);
      return `${pointX} ${pointY}`;
    });
    parts.push(`M${points.join('L')}Z`);
  }
  return parts.join('');
}

export type MaskPathOptions = {
  epsilon: number;
  minimumArea: number;
  mode: ContourMode;
  offsetX: number;
  offsetY: number;
  scale: number;
};
