import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { circle } from '#drawing/kit/path.ts';
import { candyCane, stringLights } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { kitten, teddy } from '#drawing/parts/pets.ts';
import { rectangle } from '#drawing/parts/shapes.ts';
import { skySprinkle } from '#drawing/parts/sky.ts';
import { ball, blocks } from '#drawing/parts/toys.ts';

const presents = [
  {
    fill: Color.RED,
    height: 150,
    left: 40,
    pattern: GiftPattern.DOTS,
    ribbon: Color.GOLD,
    ribbonShade: Color.GOLD_SHADE,
    shade: Color.RED_SHADE,
    top: 640,
    width: 200,
  },
  {
    fill: Color.GREEN,
    height: 190,
    left: 250,
    pattern: GiftPattern.STARS,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    shade: Color.GREEN_SHADE,
    top: 600,
    width: 220,
  },
  {
    fill: Color.PURPLE,
    height: 140,
    left: 480,
    pattern: GiftPattern.HEARTS,
    ribbon: Color.GOLD,
    ribbonShade: Color.GOLD_SHADE,
    shade: Color.PURPLE_SHADE,
    top: 650,
    width: 200,
  },
  {
    fill: Color.BLUE,
    height: 130,
    left: 90,
    pattern: GiftPattern.STARS,
    ribbon: Color.WHITE,
    ribbonShade: Color.ICING_SHADE,
    shade: Color.BLUE_SHADE,
    top: 470,
    width: 150,
  },
  {
    fill: Color.GOLD,
    height: 140,
    left: 300,
    pattern: GiftPattern.DOTS,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    shade: Color.GOLD_SHADE,
    top: 420,
    width: 130,
  },
  {
    fill: Color.TEAL,
    height: 110,
    left: 480,
    pattern: GiftPattern.DOTS,
    ribbon: Color.GOLD,
    ribbonShade: Color.GOLD_SHADE,
    shade: Color.TEAL_SHADE,
    top: 500,
    width: 160,
  },
  {
    fill: Color.RED,
    height: 80,
    left: 330,
    pattern: GiftPattern.HEARTS,
    ribbon: Color.GREEN,
    ribbonShade: Color.GREEN_SHADE,
    shade: Color.RED_SHADE,
    top: 300,
    width: 80,
  },
] as const;
const skyPoints = [
  [80, 140],
  [200, 220],
  [360, 140],
  [520, 210],
  [650, 140],
  [60, 330],
  [680, 330],
] as const;
const lightPoints = [
  [-10, 30],
  [240, 50],
  [480, 30],
  [730, 50],
] as const;

export function drawGiftPile(): Drawing {
  const drawing = new Drawing(720, 900);
  stringLights(drawing, { points: lightPoints, seed: 12 });
  skySprinkle(drawing, skyPoints, 71);
  drawing.shape('M-10 780L730 780L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 850L730 850L730 910L-10 910Z' }],
  });
  for (const [index, present] of presents.entries()) {
    wrappedGift(drawing, { ...present, seed: index });
  }
  drawing.shape(rectangle({ height: 48, left: 150, top: 610, width: 80 }, 0.2), {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
  });
  drawing.shape(circle(162, 634, 6), {
    colorWidth: 4,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 3.5,
  });
  drawing.line('M180 626L216 626M180 642L208 642', {
    color: Color.GRAY,
    colorWidth: 4,
    lineWidth: 3,
  });
  kitten(drawing, {
    baseY: 800,
    centerX: 650,
    fill: Color.ORANGE,
    shade: Color.ORANGE_SHADE,
    size: 0.42,
  });
  teddy(drawing, { baseY: 830, centerX: 70, scarf: Color.GREEN, size: 0.3 });
  candyCane(drawing, { bottom: 840, isFlipped: true, left: 560, top: 680 });
  ball(drawing, {
    centerX: 300,
    centerY: 830,
    fill: Color.RED,
    radius: 40,
    shade: Color.RED_SHADE,
  });
  blocks(drawing, { baseY: 860, count: 3, left: 380, size: 40 });
  return drawing;
}
