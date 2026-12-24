import type { Drawing } from '#drawing/kit/drawing';
import { svgPath } from '#drawing/kit/path-text';

export function backdrop(drawing: Drawing, bottom: number, fill: string): void {
  drawing.shape(svgPath`M-10 -10L730 -10L730 ${bottom}L-10 ${bottom}Z`, {
    fill,
    lineStroke: null,
    stroke: null,
  });
}

export function floor(drawing: Drawing, { fill, shade, shadeTop, top }: FloorOptions): void {
  drawing.shape(svgPath`M-10 ${top}L730 ${top}L730 910L-10 910Z`, {
    fill,
    shades: [{ fill: shade, path: svgPath`M-10 ${shadeTop}L730 ${shadeTop}L730 910L-10 910Z` }],
  });
}

export type FloorOptions = { fill: string; shade: string; shadeTop: number; top: number };
