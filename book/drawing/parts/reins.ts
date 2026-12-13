import type { Drawing } from '#drawing/kit/drawing';
import { Color } from '#drawing/kit/color';

export function reins(
  drawing: Drawing,
  { clip, innerWidth, outerWidth, path }: ReinsOptions,
): void {
  drawing.line(path, { clip, colorWidth: outerWidth, lineWidth: outerWidth });
  drawing.line(path, {
    clip,
    color: Color.FUR_BROWN,
    colorWidth: innerWidth,
    lineColor: Color.WHITE,
    lineWidth: innerWidth,
  });
}

export type ReinsOptions = {
  clip: string | null;
  innerWidth: number;
  outerWidth: number;
  path: string;
};
