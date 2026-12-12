import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, fixed, star } from '#drawing/kit/path.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { palette } from '#drawing/parts/palette.ts';
import { kitten, puppy } from '#drawing/parts/pets.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { moon } from '#drawing/parts/sky.ts';
import { ball, windowNight } from '#drawing/parts/toys.ts';
import { decoratedTree } from '#drawing/parts/tree.ts';

enum LivingRoomColor {
  WALL = '#d9ecf5',
  WALL_SHADE = '#c3dfee',
}

const presents = [
  { height: 90, left: 70, paletteIndex: 0, pattern: GiftPattern.DOTS, top: 690, width: 110 },
  { height: 70, left: 170, paletteIndex: 2, pattern: GiftPattern.STARS, top: 720, width: 90 },
  { height: 80, left: 300, paletteIndex: 4, pattern: GiftPattern.HEARTS, top: 700, width: 120 },
  { height: 60, left: 400, paletteIndex: 3, pattern: GiftPattern.DOTS, top: 730, width: 70 },
] as const;
const lightPoints = [
  [-10, 26],
  [240, 46],
  [480, 26],
  [730, 46],
] as const;

export function drawLivingRoom(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 660L-10 660Z', {
    fill: LivingRoomColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let starX = 30; starX < 720; starX += 60) {
    for (let starY = 30; starY < 660; starY += 60) {
      const offset = Math.floor(starY / 60) % 2 === 1 ? 30 : 0;
      drawing.paint(star(starX + offset, starY, 6, 2.6), { fill: LivingRoomColor.WALL_SHADE });
    }
  }
  windowNight(drawing, { height: 240, left: 470, top: 90, width: 200 });
  moon(drawing, { centerX: 620, centerY: 140, radius: 24 });
  stringLights(drawing, { points: lightPoints, seed: 8 });
  drawFloor(drawing);
  return drawing;
}

function drawFloor(drawing: Drawing): void {
  drawing.shape('M-10 660L730 660L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 780L730 780L730 910L-10 910Z' }],
  });
  for (let boardX = -20; boardX < 730; boardX += 70) {
    drawing.line(svgPath`M${boardX} 660L${boardX - 40} 910`, {
      color: Color.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawing.shape(ellipse(330, 820, 300, 64), {
    fill: Color.GREEN,
    shades: [{ fill: Color.GREEN_SHADE, path: ellipse(350, 832, 290, 56) }],
  });
  drawing.shape(ellipse(330, 820, 240, 44), {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 4,
    stroke: Color.GOLD,
  });
  drawArmchair(drawing, 520, 760, 150);
  decoratedTree(drawing, { baseY: 760, centerX: 250, height: 560, seed: 12, width: 400 });
  for (const { paletteIndex, ...present } of presents) {
    wrappedGift(drawing, { ...present, ...itemAt(palette, paletteIndex), seed: paletteIndex });
  }
  puppy(drawing, { baseY: 880, centerX: 470, hasHat: true, size: 0.5 });
  ball(drawing, {
    centerX: 120,
    centerY: 850,
    fill: Color.BLUE,
    radius: 36,
    shade: Color.BLUE_SHADE,
  });
  kitten(drawing, {
    baseY: 640,
    centerX: 640,
    fill: Color.ORANGE,
    shade: Color.ORANGE_SHADE,
    size: 0.34,
  });
}

function drawArmchair(drawing: Drawing, left: number, baseY: number, width: number): void {
  const back = { height: 170, left, top: baseY - 220, width };
  drawing.shape(rectangle(back, 0.25), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(back) }],
  });
  const seat = { height: 80, left: left - 20, top: baseY - 110, width: width + 40 };
  drawing.shape(rectangle(seat, 0.3), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(seat) }],
  });
  for (const armLeft of [left - 34, left + width - 6]) {
    const arm = { height: 120, left: armLeft, top: baseY - 150, width: 40 };
    drawing.shape(rectangle(arm, 0.4), {
      colorWidth: 6,
      fill: Color.RED,
      lineWidth: 5,
      shades: [{ fill: Color.RED_SHADE, path: rightShade(arm, 0.4) }],
    });
  }
  for (const legLeft of [left, left + width - 16]) {
    drawing.shape(rectangle({ height: 32, left: legLeft, top: baseY - 32, width: 16 }, 0.2), {
      colorWidth: 5,
      fill: Color.WOOD_SHADE,
      lineWidth: 4.5,
    });
  }
  drawing.shape(
    rectangle({ height: 60, left: left + 30, top: baseY - 180, width: width - 60 }, 0.3),
    { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 },
  );
  for (let step = 0; step < 3; step += 1) {
    const tuftX = fixed(left + 46 + (step * (width - 92)) / 2);
    drawing.line(svgPath`M${tuftX} ${baseY - 174}L${tuftX} ${baseY - 126}`, {
      color: Color.GOLD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
}
