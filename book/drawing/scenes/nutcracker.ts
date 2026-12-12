import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, star } from '#drawing/kit/path.ts';
import { candyCane } from '#drawing/parts/decorations.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { holly } from '#drawing/parts/holly.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { sparkleStar } from '#drawing/parts/sky.ts';
import { blocks, drum } from '#drawing/parts/toys.ts';

enum NutcrackerColor {
  WALL = '#fbe9c8',
  WALL_STRIPE = '#f6dcae',
}

const sparkles = [
  [100, 120],
  [620, 160],
  [80, 420],
  [640, 440],
  [360, 60],
] as const;
const jacket = { height: 190, left: -80, top: -380, width: 160 } as const;
const face = { height: 120, left: -60, top: -500, width: 120 } as const;
const hat = { height: 130, left: -70, top: -620, width: 140 } as const;

export function drawNutcracker(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 700L-10 700Z', {
    fill: NutcrackerColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let stripeX = -60; stripeX < 760; stripeX += 120) {
    drawing.shape(
      svgPath`M${stripeX} -10L${stripeX + 60} -10L${stripeX + 60} 700L${stripeX} 700Z`,
      { fill: NutcrackerColor.WALL_STRIPE, lineFill: Color.WHITE, lineStroke: null, stroke: null },
    );
  }
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 18 });
  }
  drawing.shape('M-10 700L730 700L730 910L-10 910Z', {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M-10 800L730 800L730 910L-10 910Z' }],
  });
  for (let boardX = 0; boardX < 730; boardX += 60) {
    drawing.line(svgPath`M${boardX} 700L${boardX - 20} 910`, {
      color: Color.RED_SHADE,
      colorWidth: 4,
      lineWidth: 3,
    });
  }
  drawing.group({ left: 360, scale: 1.15, top: 860 }, () => {
    drawNutcrackerBody(drawing);
    drawNutcrackerHead(drawing);
  });
  drum(drawing, { baseY: 860, centerX: 140, height: 110, width: 160 });
  blocks(drawing, { baseY: 870, count: 3, left: 520, size: 56 });
  drawing.group({ left: 610, scale: 0.5, top: 640 }, () => {
    teddy(drawing, { baseY: 0, centerX: 0, size: 1 });
  });
  holly(drawing, { centerX: 60, centerY: 680, size: 0.9 });
  candyCane(drawing, { bottom: 880, left: 660, top: 700 });
  return drawing;
}

function drawNutcrackerBody(drawing: Drawing): void {
  for (const legX of [-40, 40] as const) {
    drawing.shape(rectangle({ height: 50, left: legX - 26, top: -50, width: 52 }, 0.2), {
      colorWidth: 6,
      fill: Color.DARK,
      lineWidth: 5,
    });
    const leg = { height: 160, left: legX - 22, top: -200, width: 44 };
    drawing.shape(rectangle(leg, 0.1), {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [{ fill: Color.ICING_SHADE, path: rightShade(leg) }],
    });
  }
  drawing.shape(rectangle(jacket, 0.1), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(jacket) }],
  });
  for (const braidY of [-350, -310, -270, -230] as const) {
    drawing.line(svgPath`M-30 ${braidY}L30 ${braidY}`, {
      color: Color.GOLD,
      colorWidth: 8,
      lineWidth: 4.5,
    });
  }
  drawing.shape(rectangle({ height: 28, left: -86, top: -216, width: 172 }, 0.2), {
    colorWidth: 6,
    fill: Color.DARK,
    lineWidth: 5,
  });
  drawing.shape(rectangle({ height: 36, left: -18, top: -220, width: 36 }, 0.15), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
  drawNutcrackerArms(drawing);
}

function drawNutcrackerArms(drawing: Drawing): void {
  for (const side of [-1, 1] as const) {
    const armLeft = side * 80 - 30;
    drawing.shape(rectangle({ height: 140, left: armLeft, top: -370, width: 30 }, 0.3), {
      colorWidth: 6,
      fill: Color.RED,
      lineWidth: 5,
    });
    drawing.shape(circle(side * 95, -220, 18), { colorWidth: 5, fill: Color.SKIN, lineWidth: 4.5 });
    drawing.shape(rectangle({ height: 26, left: side * 95 - 28, top: -390, width: 56 }, 0.4), {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
    });
  }
}

function drawNutcrackerHead(drawing: Drawing): void {
  drawing.shape(rectangle(face, 0.15), {
    fill: Color.SKIN,
    shades: [{ fill: Color.SKIN_SHADE, path: rightShade(face) }],
  });
  drawing.shape(
    'M-62 -430C-70 -390 -40 -370 0 -370C40 -370 70 -390 62 -430C40 -414 -40 -414 -62 -430Z',
    { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
  );
  drawing.shape(rectangle({ height: 26, left: -30, top: -432, width: 60 }, 0.4), {
    colorWidth: 5,
    fill: Color.DARK,
    lineWidth: 4.5,
  });
  drawing.line('M-24 -420L24 -420', { color: Color.WHITE, colorWidth: 4, lineWidth: 3.5 });
  drawing.shape(
    'M-44 -450C-30 -462 -10 -458 0 -446C10 -458 30 -462 44 -450C30 -436 10 -440 0 -446C-10 -440 -30 -436 -44 -450Z',
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
  cuteEye(drawing, { centerX: -24, centerY: -472, radiusX: 8, radiusY: 10 });
  cuteEye(drawing, { centerX: 24, centerY: -472, radiusX: 8, radiusY: 10 });
  cheek(drawing, { centerX: -42, centerY: -452, radiusX: 10, radiusY: 6 });
  cheek(drawing, { centerX: 42, centerY: -452, radiusX: 10, radiusY: 6 });
  drawing.shape(ellipse(0, -458, 9, 8), { colorWidth: 4, fill: Color.PINK, lineWidth: 3.5 });
  drawing.shape(rectangle(hat, 0.15), {
    fill: Color.DARK,
    shades: [{ fill: Color.DARK_SHADE, path: rightShade(hat) }],
  });
  drawing.shape(rectangle({ height: 22, left: -78, top: -510, width: 156 }, 0.3), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
  drawing.shape(star(0, -570, 26, 11), { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 });
  drawing.shape('M-10 -620C-30 -660 -10 -690 10 -690C0 -670 10 -640 10 -620Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
  });
}
