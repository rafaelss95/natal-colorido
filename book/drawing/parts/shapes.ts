import type { Drawing, Shade } from '#drawing/kit/drawing.ts';
import { circle, fixed, roundedPolygon } from '#drawing/kit/path.ts';

export function box(drawing: Drawing, options: BoxOptions): void {
  drawing.shape(rectangle(options, options.amount ?? 0.08), {
    ...strokeWidths(options),
    fill: options.fill,
    shades: [{ fill: options.shade, path: rightShade(options) }],
  });
}

export function cornerBox({ bottom, left, right, top }: Corners, amount: number): string {
  return roundedPolygon(
    [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
    ],
    amount,
  );
}

export function disc(drawing: Drawing, options: DiscOptions): void {
  const { centerX, centerY, radius, shade } = options;
  const shades: ReadonlyArray<Shade> =
    shade == null
      ? []
      : [{ fill: shade, path: circle(centerX + radius * 0.22, centerY + radius * 0.22, radius) }];
  drawing.shape(circle(centerX, centerY, radius), {
    ...strokeWidths(options),
    fill: options.fill,
    shades,
  });
}

export function rectangle({ height, left, top, width }: Frame, amount = 0.08): string {
  return roundedPolygon(
    [
      [left, top],
      [left + width, top],
      [left + width, top + height],
      [left, top + height],
    ],
    amount,
  );
}

export function rightShade({ height, left, top, width }: Frame, share = 0.28): string {
  const start = fixed(left + width * (1 - share));
  const end = fixed(left + width + 20);
  const upper = fixed(top - 20);
  const lower = fixed(top + height + 20);
  return `M${start} ${upper}L${end} ${upper}L${end} ${lower}L${start} ${lower}Z`;
}

function strokeWidths(options: StrokeWidths): StrokeWidths {
  return { colorWidth: options.colorWidth ?? null, lineWidth: options.lineWidth ?? null };
}

export type BoxOptions = BoxStyle & Frame & StrokeWidths;

type BoxStyle = { amount?: number; fill: string; shade: string };

export type CircleSpot = { centerX: number; centerY: number; radius: number };

export type Corners = { bottom: number; left: number; right: number; top: number };

export type DiscOptions = CircleSpot & FillStyle & StrokeWidths;

type FillStyle = { fill: string; shade?: string | null };

export type Frame = { height: number; left: number; top: number; width: number };

export type OvalSpot = { centerX: number; centerY: number; radiusX: number; radiusY: number };

type StrokeWidths = { colorWidth?: number | null; lineWidth?: number | null };
