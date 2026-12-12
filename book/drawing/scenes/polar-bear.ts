import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, fixed } from '#drawing/kit/path.ts';
import { bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { pine } from '#drawing/parts/landscape.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { santaHat } from '#drawing/parts/santa-hat.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { cloud, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const slopeTrees = [60, 160, 240] as const;
const snowballs = [
  { centerX: 160, centerY: 600, radius: 10 },
  { centerX: 120, centerY: 560, radius: 7 },
  { centerX: 200, centerY: 640, radius: 8 },
] as const;
const snowflakes = [
  [40, 760],
  [340, 880],
  [460, 860],
  [700, 880],
] as const;
const SLED_WIDTH_IN_PIXELS = 260;
const sledSeat = {
  height: 32,
  left: -SLED_WIDTH_IN_PIXELS / 2,
  top: 14,
  width: SLED_WIDTH_IN_PIXELS,
} as const;
const skyPoints = [
  [60, 60],
  [200, 50],
  [340, 110],
  [470, 60],
  [620, 120],
  [100, 200],
  [560, 220],
  [680, 300],
  [300, 230],
] as const;

export function drawPolarBear(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 31);
  cloud(drawing, { centerX: 460, centerY: 220, width: 150 });
  cloud(drawing, { centerX: 150, centerY: 130, width: 120 });
  pine(drawing, { baseY: 420, centerX: 600, height: 260, width: 120 });
  pine(drawing, { baseY: 470, centerX: 690, height: 200, width: 90 });
  drawing.shape('M-10 360C120 360 260 420 400 520C520 610 620 660 730 680L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: 'M-10 600C200 640 400 700 730 760L730 910L-10 910Z' }],
    stroke: Color.SNOW_EDGE,
  });
  for (const treeX of slopeTrees) {
    const treeY = 360 + (treeX + 10) * 0.25;
    pine(drawing, { baseY: treeY + 10, centerX: treeX, height: 140, width: 64 });
  }
  drawing.group({ left: 360, rotation: 24, top: 560 }, () => {
    drawSled(drawing);
  });
  for (const { centerX, centerY, radius } of snowballs) {
    drawing.shape(circle(centerX, centerY, radius), {
      colorWidth: 4,
      fill: Color.WHITE,
      lineWidth: 3.5,
      stroke: Color.SNOW_EDGE,
    });
  }
  bunny(drawing, { baseY: 850, centerX: 120, size: 0.55 });
  bunny(drawing, { baseY: 870, centerX: 230, fill: Color.TAN, shade: Color.TAN_SHADE, size: 0.45 });
  drawing.group({ left: 600, scale: 0.5, top: 860 }, () => {
    character(drawing, sprites(SpriteName.ALGODAO_07), { baseY: 0, centerX: 0, height: 500 });
  });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawSled(drawing: Drawing): void {
  const half = SLED_WIDTH_IN_PIXELS / 2;
  drawing.tube(
    svgPath`M${-half - 20} 70L${half} 70C${half + 40} 70 ${half + 40} 20 ${half + 10} 14`,
    { fill: Color.GRAY, innerWidth: 9 },
  );
  drawing.tube(svgPath`M${-half + 20} 70L${-half + 20} 44M${half - 20} 70L${half - 20} 44`, {
    fill: Color.GRAY,
    innerWidth: 7,
  });
  drawing.shape(rectangle(sledSeat, 0.3), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(sledSeat) }],
  });
  for (let step = 1; step < 6; step += 1) {
    const slatX = fixed(-half + (SLED_WIDTH_IN_PIXELS * step) / 6);
    drawing.line(svgPath`M${slatX} 16L${slatX} 44`, {
      color: Color.RED_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  teddy(drawing, {
    baseY: 30,
    centerX: 0,
    fur: Color.WHITE,
    furShade: Color.SNOW_SHADE,
    muzzle: Color.WHITE,
    scarf: Color.BLUE,
    size: 0.72,
  });
  santaHat(drawing, { brimY: -196, centerX: 4, tilt: -6, width: 120 });
}
