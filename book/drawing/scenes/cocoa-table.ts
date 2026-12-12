import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { candle, candyCane, stringLights, wreath } from '#drawing/parts/decorations.ts';
import { gingerbread } from '#drawing/parts/gingerbread.ts';
import { holly } from '#drawing/parts/holly.ts';
import { moon } from '#drawing/parts/sky.ts';
import { MugPattern, mug, windowNight } from '#drawing/parts/toys.ts';

enum CocoaColor {
  COOKIE = '#e0a95e',
  COOKIE_SHADE = '#c58a40',
  WALL = '#fbe3d6',
  WALL_SHADE = '#f2cdb9',
}

const grainLines = [620, 700, 790, 870] as const;
const starCookies = [
  [340, 820],
  [380, 830],
] as const;
const lightPoints = [
  [-10, 40],
  [240, 60],
  [480, 40],
  [730, 60],
] as const;

export function drawCocoaTable(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 560L-10 560Z', {
    fill: CocoaColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let stripeX = 0; stripeX < 730; stripeX += 90) {
    drawing.line(svgPath`M${stripeX} -10L${stripeX} 560`, {
      color: CocoaColor.WALL_SHADE,
      colorWidth: 26,
      lineWidth: 0.1,
      only: Version.COLOR,
    });
  }
  stringLights(drawing, { points: lightPoints, seed: 10 });
  windowNight(drawing, { height: 260, left: 80, top: 120, width: 240 });
  moon(drawing, { centerX: 260, centerY: 170, radius: 28 });
  wreath(drawing, { centerX: 540, centerY: 250, radius: 100 });
  drawing.shape('M-10 560L730 560L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 760L730 760L730 910L-10 910Z' }],
  });
  for (const grainY of grainLines) {
    drawing.line(svgPath`M-10 ${grainY}C200 ${grainY - 10} 500 ${grainY + 10} 730 ${grainY}`, {
      color: Color.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawing.shape(ellipse(360, 690, 340, 90), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: ellipse(380, 700, 330, 84) }],
  });
  for (let index = 0; index < 12; index += 1) {
    const angle = (index * 2 * Math.PI) / 12;
    drawing.shape(star(360 + 300 * Math.cos(angle), 690 + 76 * Math.sin(angle), 10, 4.5), {
      colorWidth: 3.5,
      fill: Color.WHITE,
      lineWidth: 3,
    });
  }
  drawTreats(drawing);
  return drawing;
}

function drawTreats(drawing: Drawing): void {
  mug(drawing, {
    baseY: 720,
    centerX: 190,
    fill: Color.GREEN,
    pattern: MugPattern.STARS,
    shade: Color.GREEN_SHADE,
    size: 0.95,
  });
  mug(drawing, {
    baseY: 740,
    centerX: 470,
    fill: Color.BLUE,
    pattern: MugPattern.SNOWFLAKE,
    shade: Color.BLUE_SHADE,
    size: 1.05,
  });
  drawing.shape(ellipse(360, 830, 150, 40), {
    fill: Color.WHITE,
    shades: [{ fill: Color.GRAY_SHADE, path: ellipse(370, 838, 146, 36) }],
  });
  gingerbread(drawing, { centerX: 290, size: 0.5, top: 730 });
  gingerbread(drawing, {
    centerX: 420,
    fill: CocoaColor.COOKIE_SHADE,
    shade: Color.BROWN,
    size: 0.45,
    top: 740,
  });
  for (const [centerX, centerY] of starCookies) {
    drawing.shape(star(centerX, centerY, 22, 10), {
      colorWidth: 5,
      fill: CocoaColor.COOKIE,
      lineWidth: 4.5,
      shades: [{ fill: CocoaColor.COOKIE_SHADE, path: star(centerX + 4, centerY + 4, 22, 10) }],
    });
  }
  candyCane(drawing, { bottom: 840, isFlipped: true, left: 600, top: 640 });
  candyCane(drawing, { bottom: 850, left: 640, top: 660 });
  candle(drawing, {
    baseY: 800,
    centerX: 80,
    fill: Color.RED,
    height: 120,
    shade: Color.RED_SHADE,
    width: 40,
  });
  holly(drawing, { centerX: 80, centerY: 810, size: 0.8 });
}
