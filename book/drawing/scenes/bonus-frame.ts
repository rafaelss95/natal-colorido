import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { star } from '#drawing/kit/path.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';

export const BONUS_PAGE_WIDTH_IN_PIXELS = 720;
export const BONUS_PAGE_HEIGHT_IN_PIXELS = 1018;
const FRAME_INSET_IN_PIXELS = 26;

export function bonusFrame(drawing: Drawing): void {
  drawing.shape(
    rectangle(
      {
        height: BONUS_PAGE_HEIGHT_IN_PIXELS - FRAME_INSET_IN_PIXELS * 2,
        left: FRAME_INSET_IN_PIXELS,
        top: FRAME_INSET_IN_PIXELS,
        width: BONUS_PAGE_WIDTH_IN_PIXELS - FRAME_INSET_IN_PIXELS * 2,
      },
      0.04,
    ),
    { colorWidth: 7, fill: Color.NONE, lineFill: Color.NONE, lineWidth: 6 },
  );
  drawing.shape(
    rectangle(
      {
        height: BONUS_PAGE_HEIGHT_IN_PIXELS - FRAME_INSET_IN_PIXELS * 2 - 24,
        left: FRAME_INSET_IN_PIXELS + 12,
        top: FRAME_INSET_IN_PIXELS + 12,
        width: BONUS_PAGE_WIDTH_IN_PIXELS - FRAME_INSET_IN_PIXELS * 2 - 24,
      },
      0.035,
    ),
    { colorWidth: 3.5, fill: Color.NONE, lineFill: Color.NONE, lineWidth: 3 },
  );
  const corners = [
    [FRAME_INSET_IN_PIXELS, FRAME_INSET_IN_PIXELS],
    [BONUS_PAGE_WIDTH_IN_PIXELS - FRAME_INSET_IN_PIXELS, FRAME_INSET_IN_PIXELS],
    [FRAME_INSET_IN_PIXELS, BONUS_PAGE_HEIGHT_IN_PIXELS - FRAME_INSET_IN_PIXELS],
    [
      BONUS_PAGE_WIDTH_IN_PIXELS - FRAME_INSET_IN_PIXELS,
      BONUS_PAGE_HEIGHT_IN_PIXELS - FRAME_INSET_IN_PIXELS,
    ],
  ] as const;
  for (const [centerX, centerY] of corners) {
    drawing.shape(star(centerX, centerY, 22, 10), {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
      shades: [{ fill: Color.GOLD_SHADE, path: star(centerX + 4, centerY + 4, 22, 10) }],
    });
  }
}

export function ribbonBanner(
  drawing: Drawing,
  { centerX, centerY, height, width }: BannerFrame,
): void {
  for (const side of [-1, 1] as const) {
    const tailX = centerX + side * (width / 2 - 10);
    drawing.shape(
      svgPath`M${tailX} ${centerY - height * 0.3}L${tailX + side * 70} ${centerY - height * 0.3}L${tailX + side * 46} ${centerY + height * 0.2}L${tailX + side * 70} ${centerY + height * 0.7}L${tailX} ${centerY + height * 0.7}Z`,
      { colorWidth: 6, fill: Color.RED_SHADE, lineWidth: 5 },
    );
  }
  const banner = { height, left: centerX - width / 2, top: centerY - height / 2, width };
  drawing.shape(rectangle(banner, 0.15), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(banner, 0.2) }],
  });
}

type BannerFrame = { centerX: number; centerY: number; height: number; width: number };
