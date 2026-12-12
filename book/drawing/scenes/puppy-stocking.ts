import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { candyCane } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { holly } from '#drawing/parts/holly.ts';
import { puppy } from '#drawing/parts/pets.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { ball, windowNight } from '#drawing/parts/toys.ts';

enum PuppyColor {
  WALL = '#f8ead7',
  WALL_SHADE = '#efd8ba',
}

const mantel = { height: 30, left: 20, top: 120, width: 680 } as const;
const cuff = { height: 50, left: -74, top: 0, width: 156 } as const;
const stockings = [
  { fill: Color.RED, left: 120, shade: Color.RED_SHADE },
  { fill: Color.GREEN, left: 360, shade: Color.GREEN_SHADE },
  { fill: Color.BLUE, left: 600, shade: Color.BLUE_SHADE },
] as const;
const presents = [
  {
    fill: Color.PURPLE,
    height: 110,
    left: 30,
    pattern: GiftPattern.STARS,
    seed: 1,
    shade: Color.PURPLE_SHADE,
    top: 670,
    width: 130,
  },
  {
    fill: Color.GOLD,
    height: 80,
    left: 55,
    pattern: GiftPattern.DOTS,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    seed: 2,
    shade: Color.GOLD_SHADE,
    top: 590,
    width: 80,
  },
] as const;

export function drawPuppyStocking(): Drawing {
  const drawing = new Drawing(720, 900);
  drawWall(drawing);
  drawFloor(drawing);
  puppy(drawing, { baseY: 860, centerX: 380, size: 0.95 });
  drawBone(drawing, { angle: 10, centerX: 600, centerY: 860, size: 0.7 });
  for (const present of presents) {
    wrappedGift(drawing, present);
  }
  candyCane(drawing, { bottom: 800, left: 190, top: 690 });
  ball(drawing, {
    centerX: 610,
    centerY: 760,
    fill: Color.RED,
    radius: 34,
    shade: Color.RED_SHADE,
  });
  return drawing;
}

function drawFloor(drawing: Drawing): void {
  drawing.shape('M-10 650L730 650L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 770L730 770L730 910L-10 910Z' }],
  });
  for (let boardX = 0; boardX < 730; boardX += 80) {
    drawing.line(svgPath`M${boardX} 650L${boardX - 30} 910`, {
      color: Color.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawing.shape(ellipse(380, 840, 280, 50), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: ellipse(400, 850, 270, 44) }],
  });
  drawing.shape(ellipse(380, 840, 220, 34), {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 4,
    stroke: Color.WHITE,
  });
}

function drawWall(drawing: Drawing): void {
  drawing.shape('M-10 -10L730 -10L730 650L-10 650Z', {
    fill: PuppyColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let stripeX = -10; stripeX < 730; stripeX += 60) {
    drawing.line(svgPath`M${stripeX} -10L${stripeX} 650`, {
      color: PuppyColor.WALL_SHADE,
      colorWidth: 20,
      lineWidth: 0.1,
      only: Version.COLOR,
    });
  }
  drawing.shape(rectangle(mantel, 0.3), {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(mantel) }],
  });
  drawing.tube('M20 150Q190 210 360 160Q530 210 700 150', { fill: Color.GREEN, innerWidth: 20 });
  for (const hollyX of [110, 360, 610] as const) {
    holly(drawing, { centerX: hollyX, centerY: 178, size: 0.6 });
  }
  for (const stocking of stockings) {
    drawStocking(drawing, stocking);
  }
  for (const { left } of stockings) {
    drawing.line(svgPath`M${left} 150L${left} 196`, { colorWidth: 5, lineWidth: 4.5 });
  }
  drawBone(drawing, { angle: -20, centerX: 360, centerY: 200, size: 0.6 });
  windowNight(drawing, { height: 150, left: 480, top: 470, width: 180 });
}

function drawBone(drawing: Drawing, { angle, centerX, centerY, size }: BonePlacement): void {
  drawing.group({ left: centerX, rotation: angle, scale: size, top: centerY }, () => {
    drawing.shape(
      'M-50 -10L50 -10C54 -30 80 -30 80 -14C92 -14 92 14 80 14C80 30 54 30 50 10L-50 10C-54 30 -80 30 -80 14C-92 14 -92 -14 -80 -14C-80 -30 -54 -30 -50 -10Z',
      {
        colorWidth: 6,
        fill: Color.WHITE,
        lineWidth: 5,
        shades: [{ fill: Color.ICING_SHADE, path: 'M-100 2L100 2L100 40L-100 40Z' }],
      },
    );
  });
}

function drawStocking(drawing: Drawing, { fill, left, shade }: StockingPlacement): void {
  drawing.group({ left, scale: 120 / 150, top: 190 }, () => {
    drawing.shape(
      'M-60 30L-60 200C-60 230 -80 250 -100 262C-130 280 -120 320 -80 320L20 300C60 290 70 260 70 230L70 30Z',
      { fill, shades: [{ fill: shade, path: 'M20 20L90 20L90 330L20 330Z' }] },
    );
    drawing.shape(rectangle(cuff, 0.3), {
      fill: Color.WHITE,
      shades: [{ fill: Color.ICING_SHADE, path: rightShade(cuff) }],
    });
    for (const starY of [90, 150, 210] as const) {
      drawing.shape(star(5, starY, 16, 7), { colorWidth: 4, fill: Color.WHITE, lineWidth: 3.5 });
    }
  });
}

type BonePlacement = { angle: number; centerX: number; centerY: number; size: number };

type StockingPlacement = { fill: string; left: number; shade: string };
