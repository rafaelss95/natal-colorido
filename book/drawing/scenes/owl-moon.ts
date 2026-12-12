import type { Point } from '#drawing/kit/path.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt, pairs } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle } from '#drawing/kit/path.ts';
import { bunny, owl } from '#drawing/parts/animals.ts';
import { holly } from '#drawing/parts/holly.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament.ts';
import { santaHat } from '#drawing/parts/santa-hat.ts';
import { skySprinkle, snowflake } from '#drawing/parts/sky.ts';

enum OwlMoonColor {
  MOON_SHADE = '#f9d86a',
}

const craters = [
  { centerX: 420, centerY: 200, radius: 26 },
  { centerX: 540, centerY: 300, radius: 18 },
  { centerX: 470, centerY: 360, radius: 12 },
  { centerX: 380, centerY: 300, radius: 10 },
] as const;
const pines = [
  { baseY: 900, centerX: 60, height: 320, width: 150 },
  { baseY: 900, centerX: 660, height: 360, width: 160 },
] as const;
const snowCaps = [
  [80, 540],
  [250, 532],
  [520, 548],
  [660, 520],
] as const;
const hangingOrnaments = [
  { centerX: 300, centerY: 640, fill: Color.RED, shade: Color.RED_SHADE },
  { centerX: 560, centerY: 620, fill: Color.GOLD, shade: Color.GOLD_SHADE },
] as const;
const snowflakes = [
  [200, 880],
  [520, 860],
  [300, 800],
] as const;
const skyPoints = [
  [60, 60],
  [160, 160],
  [80, 300],
  [240, 60],
  [690, 80],
  [680, 480],
  [200, 420],
  [40, 470],
] as const;

export function drawOwlMoon(): Drawing {
  const drawing = new Drawing(720, 900);
  drawMoon(drawing);
  skySprinkle(drawing, skyPoints, 51);
  for (const tree of pines) {
    pine(drawing, tree);
  }
  drawBranch(
    drawing,
    [
      [-20, 560],
      [200, 540],
      [420, 580],
      [740, 520],
    ],
    30,
  );
  drawBranch(
    drawing,
    [
      [300, 560],
      [360, 500],
      [430, 470],
    ],
    14,
  );
  for (const [crestX, crestY] of snowCaps) {
    drawing.shape(
      svgPath`M${crestX - 50} ${crestY}C${crestX - 40} ${crestY - 24} ${crestX + 40} ${crestY - 24} ${crestX + 50} ${crestY}C${crestX + 20} ${crestY - 8} ${crestX - 20} ${crestY - 8} ${crestX - 50} ${crestY}Z`,
      { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
    );
  }
  drawBranchFriends(drawing);
  ground(drawing, 760);
  bunny(drawing, { baseY: 880, centerX: 360, size: 0.55 });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawMoon(drawing: Drawing): void {
  drawing.shape(circle(470, 260, 190), {
    colorWidth: 6,
    fill: Color.GOLD_LIGHT,
    lineWidth: 5,
    shades: [{ fill: OwlMoonColor.MOON_SHADE, path: circle(500, 290, 186) }],
  });
  for (const { centerX, centerY, radius } of craters) {
    drawing.shape(circle(centerX, centerY, radius), {
      colorWidth: 4,
      fill: OwlMoonColor.MOON_SHADE,
      lineFill: Color.WHITE,
      lineWidth: 3.5,
    });
  }
}

function drawBranchFriends(drawing: Drawing): void {
  owl(drawing, { baseY: 548, centerX: 200, size: 0.9 });
  owl(drawing, {
    baseY: 568,
    belly: Color.WHITE,
    centerX: 470,
    fill: Color.GRAY,
    shade: Color.GRAY_DARK,
    size: 0.6,
  });
  santaHat(drawing, { brimY: 568 - 0.6 * 262, centerX: 470, tilt: -10, width: 80 });
  holly(drawing, { centerX: 360, centerY: 580, size: 0.8 });
  holly(drawing, { centerX: 620, centerY: 540, size: 0.8 });
  for (const { centerX, centerY, fill, shade } of hangingOrnaments) {
    drawing.line(svgPath`M${centerX} 570L${centerX} ${centerY - 40}`, {
      colorWidth: 4,
      lineWidth: 3.5,
    });
    ornament(drawing, { centerX, centerY, fill, pattern: OrnamentPattern.STAR, radius: 26, shade });
  }
}

function drawBranch(drawing: Drawing, points: ReadonlyArray<Point>, thickness: number): void {
  const [firstX, firstY] = itemAt(points, 0);
  let path = svgPath`M${firstX} ${firstY}`;
  for (const [[startX, startY], [endX, endY]] of pairs(points)) {
    path += svgPath`Q${(startX + endX) / 2} ${Math.min(startY, endY) - 14} ${endX} ${endY}`;
  }
  drawing.tube(path, { fill: Color.WOOD, innerWidth: thickness });
}
