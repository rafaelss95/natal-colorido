import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { ellipse } from '#drawing/kit/path.ts';
import { bird, fox, owl } from '#drawing/parts/animals.ts';
import { holly } from '#drawing/parts/holly.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { disc } from '#drawing/parts/shapes.ts';
import { moon, skySprinkle, snowflake } from '#drawing/parts/sky.ts';

const pines = [
  { baseY: 560, centerX: 60, height: 340, width: 150 },
  { baseY: 500, centerX: 200, height: 240, width: 110 },
  { baseY: 500, centerX: 540, height: 260, width: 120 },
  { baseY: 560, centerX: 680, height: 360, width: 160 },
] as const;
const berries = [
  { centerX: 120, centerY: 780, fill: Color.RED, radius: 22, shade: Color.RED_SHADE },
  { centerX: 150, centerY: 840, fill: Color.GOLD, radius: 22, shade: Color.GOLD_SHADE },
] as const;
const snowflakes = [
  { centerX: 200, centerY: 880 },
  { centerX: 520, centerY: 890 },
  { centerX: 40, centerY: 700 },
  { centerX: 690, centerY: 800 },
] as const;
const skyPoints = [
  [260, 60],
  [380, 130],
  [500, 50],
  [640, 100],
  [300, 240],
  [560, 230],
  [40, 250],
  [690, 300],
] as const;

export function drawFoxForest(): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 120, centerY: 100, radius: 50 });
  skySprinkle(drawing, skyPoints, 41);
  for (const tree of pines) {
    pine(drawing, tree);
  }
  ground(drawing, 560);
  drawing.shape('M470 770C470 710 520 670 600 670C680 670 730 710 730 770Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M600 650L740 650L740 780L600 780Z' }],
  });
  drawing.shape(ellipse(600, 712, 48, 32), { colorWidth: 6, fill: Color.DARK, lineWidth: 5 });
  drawing.shape(
    'M468 710C490 660 540 650 600 650C680 650 730 670 742 710C720 690 680 678 600 678C530 678 490 690 468 710Z',
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
  owl(drawing, { baseY: 740, centerX: 600, size: 0.22 });
  fox(drawing, { baseY: 840, centerX: 250, size: 0.95 });
  for (const berry of berries) {
    disc(drawing, berry);
  }
  drawing.shape('M100 770C110 740 140 740 150 760', {
    colorWidth: 5,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 4.5,
  });
  holly(drawing, { angle: -10, centerX: 80, centerY: 870, size: 0.9 });
  holly(drawing, { angle: 15, centerX: 640, centerY: 870, size: 0.9 });
  bird(drawing, {
    centerX: 470,
    centerY: 840,
    fill: Color.BLUE,
    hasCrest: false,
    isFlipped: true,
    shade: Color.BLUE_SHADE,
    size: 0.5,
  });
  for (const flake of snowflakes) {
    snowflake(drawing, { ...flake, size: 11, strokeWidth: 4 });
  }
  return drawing;
}
