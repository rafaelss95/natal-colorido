import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { degreesToRadians, fixed, lens } from '#drawing/kit/path.ts';
import { bell } from '#drawing/parts/decorations.ts';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament.ts';
import { skySprinkle } from '#drawing/parts/sky.ts';

const needleAngles = [-120, -60, 60, 120] as const;
const hangingOrnaments = [
  {
    accent: Color.WHITE,
    centerX: 110,
    centerY: 330,
    fill: Color.RED,
    pattern: OrnamentPattern.STRIPES,
    radius: 80,
    shade: Color.RED_SHADE,
  },
  {
    accent: Color.WHITE,
    centerX: 300,
    centerY: 260,
    fill: Color.BLUE,
    pattern: OrnamentPattern.SNOWFLAKE,
    radius: 70,
    shade: Color.BLUE_SHADE,
  },
  {
    accent: Color.GOLD,
    centerX: 500,
    centerY: 340,
    fill: Color.GREEN,
    pattern: OrnamentPattern.ZIGZAG,
    radius: 90,
    shade: Color.GREEN_SHADE,
  },
  {
    accent: Color.WHITE,
    centerX: 640,
    centerY: 230,
    fill: Color.PURPLE,
    pattern: OrnamentPattern.DOTS,
    radius: 56,
    shade: Color.PURPLE_SHADE,
  },
  {
    accent: Color.RED,
    centerX: 200,
    centerY: 560,
    fill: Color.GOLD,
    pattern: OrnamentPattern.BAND,
    radius: 90,
    shade: Color.GOLD_SHADE,
  },
  {
    accent: Color.GOLD,
    centerX: 420,
    centerY: 600,
    fill: Color.TEAL,
    pattern: OrnamentPattern.STAR,
    radius: 84,
    shade: Color.TEAL_SHADE,
  },
  {
    accent: Color.GOLD,
    centerX: 610,
    centerY: 560,
    fill: Color.RED,
    pattern: OrnamentPattern.DOTS,
    radius: 66,
    shade: Color.RED_SHADE,
  },
  {
    accent: Color.WHITE,
    centerX: 90,
    centerY: 700,
    fill: Color.BLUE,
    pattern: OrnamentPattern.ZIGZAG,
    radius: 58,
    shade: Color.BLUE_SHADE,
  },
  {
    accent: Color.GOLD,
    centerX: 330,
    centerY: 790,
    fill: Color.PURPLE,
    pattern: OrnamentPattern.STRIPES,
    radius: 66,
    shade: Color.PURPLE_SHADE,
  },
  {
    accent: Color.WHITE,
    centerX: 560,
    centerY: 770,
    fill: Color.GREEN,
    pattern: OrnamentPattern.BAND,
    radius: 72,
    shade: Color.GREEN_SHADE,
  },
] as const;
const bells = [
  [40, 150],
  [240, 130],
  [460, 110],
  [680, 110],
] as const;
const skyPoints = [
  [40, 300],
  [690, 340],
  [60, 620],
  [680, 640],
  [360, 860],
  [120, 860],
  [600, 870],
] as const;

export function drawOrnaments(): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 61);
  drawing.tube('M-20 120C120 80 300 140 420 100C540 60 640 110 740 80', {
    fill: Color.WOOD,
    innerWidth: 26,
  });
  for (let index = 0; index < 14; index += 1) {
    const twigX = -10 + index * 56;
    const twigY = 112 + 18 * Math.sin(index * 0.9);
    for (const angle of needleAngles) {
      const radians = degreesToRadians(angle);
      const needle = lens({
        angle,
        centerX: twigX + 18 * Math.cos(radians),
        centerY: twigY + 18 * Math.sin(radians),
        length: 46,
        width: 8,
      });
      drawing.shape(needle.path, { colorWidth: 4, fill: Color.GREEN, lineWidth: 3.5 });
    }
  }
  for (const { centerX, centerY, radius } of hangingOrnaments) {
    drawing.line(svgPath`M${centerX} 110L${centerX} ${fixed(centerY - radius * 1.62)}`, {
      color: Color.GOLD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  for (const options of hangingOrnaments) {
    ornament(drawing, options);
  }
  for (const [centerX, centerY] of bells) {
    bell(drawing, { centerX, centerY: centerY + 40, size: 0.28 });
  }
  return drawing;
}
