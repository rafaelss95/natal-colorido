import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { bird, bunny } from '#drawing/parts/animals.ts';
import { bell } from '#drawing/parts/decorations.ts';
import { holly } from '#drawing/parts/holly.ts';
import { ground, house, pine } from '#drawing/parts/landscape.ts';
import { moon, skySprinkle, snowflake } from '#drawing/parts/sky.ts';

enum CardinalsColor {
  WALL = '#f6c9a6',
  WALL_SHADE = '#e7ad84',
}

const snowCaps = [
  [60, 488],
  [300, 474],
  [560, 404],
] as const;
const hollies = [
  { angle: 10, centerX: 120, centerY: 510 },
  { angle: -20, centerX: 440, centerY: 470 },
  { angle: 15, centerX: 640, centerY: 420 },
  { angle: -30, centerX: 250, centerY: 380 },
  { angle: 20, centerX: 530, centerY: 360 },
] as const;
const bells = [
  { centerX: 150, centerY: 600, fill: Color.RED, shade: Color.RED_SHADE },
  { centerX: 330, centerY: 580, fill: Color.GOLD, shade: Color.GOLD_SHADE },
  { centerX: 620, centerY: 520, fill: Color.BLUE, shade: Color.BLUE_SHADE },
] as const;
const snowflakes = [
  [40, 700],
  [680, 720],
  [200, 780],
  [350, 860],
] as const;
const skyPoints = [
  [40, 300],
  [330, 60],
  [440, 170],
  [690, 260],
  [480, 40],
  [300, 250],
  [700, 40],
] as const;

export function drawCardinals(): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 600, centerY: 120, radius: 58 });
  skySprinkle(drawing, skyPoints, 101);
  drawUpperBranch(drawing);
  drawing.tube('M-20 520C120 480 260 520 380 470C500 420 600 440 740 380', {
    fill: Color.WOOD,
    innerWidth: 30,
  });
  drawing.tube('M380 470C400 400 440 360 500 330', { fill: Color.WOOD, innerWidth: 16 });
  drawing.tube('M180 500C160 440 170 400 200 360', { fill: Color.WOOD, innerWidth: 14 });
  for (const [crestX, crestY] of snowCaps) {
    drawing.shape(
      svgPath`M${crestX - 54} ${crestY}C${crestX - 40} ${crestY - 26} ${crestX + 40} ${crestY - 26} ${crestX + 54} ${crestY}C${crestX + 20} ${crestY - 10} ${crestX - 20} ${crestY - 10} ${crestX - 54} ${crestY}Z`,
      { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
    );
  }
  for (const placement of hollies) {
    holly(drawing, { ...placement, size: 1.1 });
  }
  bird(drawing, { centerX: 260, centerY: 440, fill: Color.RED, shade: Color.RED_SHADE, size: 1.2 });
  bird(drawing, {
    centerX: 560,
    centerY: 380,
    fill: Color.RED,
    isFlipped: true,
    shade: Color.RED_SHADE,
    size: 1,
  });
  bird(drawing, {
    centerX: 420,
    centerY: 310,
    fill: Color.BLUE,
    hasCrest: false,
    shade: Color.BLUE_SHADE,
    size: 0.8,
  });
  for (const { centerX, centerY, fill, shade } of bells) {
    drawing.line(svgPath`M${centerX} 500L${centerX} ${centerY - 40}`, {
      colorWidth: 4,
      lineWidth: 3.5,
    });
    bell(drawing, { centerX, centerY, fill, shade, size: 0.45 });
  }
  drawCottage(drawing);
  return drawing;
}

function drawUpperBranch(drawing: Drawing): void {
  drawing.tube('M-20 150C70 168 150 160 250 206', { fill: Color.WOOD, innerWidth: 22 });
  drawing.shape('M10 140C40 124 110 128 150 140C110 138 50 138 10 140Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
  });
  holly(drawing, { angle: -12, centerX: 90, centerY: 168, size: 0.9 });
  bird(drawing, { centerX: 196, centerY: 158, fill: Color.RED, shade: Color.RED_SHADE, size: 0.9 });
  drawing.line('M60 160L60 214', { colorWidth: 4, lineWidth: 3.5 });
  bell(drawing, {
    centerX: 60,
    centerY: 244,
    fill: Color.GOLD,
    shade: Color.GOLD_SHADE,
    size: 0.4,
  });
}

function drawCottage(drawing: Drawing): void {
  ground(drawing, 720);
  house(drawing, {
    baseY: 860,
    height: 120,
    left: 420,
    wall: CardinalsColor.WALL,
    wallShade: CardinalsColor.WALL_SHADE,
    width: 180,
  });
  pine(drawing, { baseY: 860, centerX: 640, height: 180, width: 80 });
  pine(drawing, { baseY: 860, centerX: 100, height: 160, width: 74 });
  bunny(drawing, { baseY: 880, centerX: 260, size: 0.45 });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
}
