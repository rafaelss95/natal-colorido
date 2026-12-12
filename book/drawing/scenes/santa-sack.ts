import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, star } from '#drawing/kit/path.ts';
import { candyCane, stringLights } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { palette } from '#drawing/parts/palette.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { santaHat } from '#drawing/parts/santa-hat.ts';
import { disc, rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { sparkleStar } from '#drawing/parts/sky.ts';
import { ball } from '#drawing/parts/toys.ts';

enum SackColor {
  BURLAP = '#c9a27a',
  BURLAP_SHADE = '#a88257',
  WALL = '#fdf0dc',
}

const sparkles = [
  [70, 140],
  [650, 150],
  [360, 120],
  [200, 230],
  [560, 250],
] as const;
const seams = [
  { endX: 260, endY: 700, startX: 220, startY: 520 },
  { endX: 360, endY: 720, startX: 360, startY: 480 },
  { endX: 460, endY: 700, startX: 500, startY: 520 },
] as const;
const presents = [
  { height: 100, left: 30, paletteIndex: 0, pattern: GiftPattern.DOTS, top: 690, width: 120 },
  { height: 110, left: 580, paletteIndex: 2, pattern: GiftPattern.HEARTS, top: 680, width: 120 },
  { height: 70, left: 90, paletteIndex: 3, pattern: GiftPattern.DOTS, top: 620, width: 70 },
] as const;
const robotBody = { height: 116, left: -60, top: -170, width: 120 } as const;
const robotHead = { height: 84, left: -50, top: -260, width: 100 } as const;
const truckBody = { height: 80, left: -60, top: -110, width: 120 } as const;
const sackBand = { height: 36, left: 260, top: 370, width: 200 } as const;
const lightPoints = [
  [-10, 30],
  [240, 50],
  [480, 30],
  [730, 50],
] as const;

export function drawSantaSack(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 910L-10 910Z', {
    fill: SackColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  stringLights(drawing, { points: lightPoints, seed: 15 });
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 16 });
  }
  drawing.shape('M-10 780L730 780L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 840L730 840L730 910L-10 910Z' }],
  });
  drawToys(drawing);
  drawing.shape(
    'M150 780C90 700 100 520 200 450C230 420 260 400 280 380L440 380C460 400 490 420 520 450C620 520 630 700 570 780Z',
    {
      fill: SackColor.BURLAP,
      shades: [{ fill: SackColor.BURLAP_SHADE, path: 'M430 370L650 370L650 790L430 790Z' }],
    },
  );
  for (const { endX, endY, startX, startY } of seams) {
    drawing.line(
      svgPath`M${startX} ${startY}Q${(startX + endX) / 2 + 20} ${(startY + endY) / 2} ${endX} ${endY}`,
      { color: SackColor.BURLAP_SHADE, colorWidth: 5, lineWidth: 4 },
    );
  }
  drawing.shape(rectangle(sackBand, 0.4), {
    colorWidth: 6,
    fill: Color.RED,
    lineWidth: 5,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(sackBand) }],
  });
  for (const { paletteIndex, ...present } of presents) {
    wrappedGift(drawing, { ...present, ...itemAt(palette, paletteIndex), seed: paletteIndex });
  }
  drawing.shape(star(360, 600, 60, 26), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: star(366, 606, 60, 26) }],
  });
  santaHat(drawing, { brimY: 660, centerX: 620, tilt: 10, width: 120 });
  return drawing;
}

function drawRobot(drawing: Drawing): void {
  drawing.group({ left: 430, scale: 0.5, top: 420 }, () => {
    for (const legX of [-30, 30] as const) {
      drawing.shape(rectangle({ height: 60, left: legX - 14, top: -60, width: 28 }, 0.2), {
        colorWidth: 6,
        fill: Color.GRAY,
        lineWidth: 5,
      });
    }
    drawing.shape(rectangle(robotBody, 0.1), {
      fill: Color.BLUE,
      shades: [{ fill: Color.BLUE_SHADE, path: rightShade(robotBody) }],
    });
    drawing.shape(rectangle({ height: 46, left: -34, top: -150, width: 68 }, 0.1), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
    });
    for (const [lightX, fill] of [
      [-18, Color.RED],
      [0, Color.GOLD],
      [18, Color.GREEN],
    ] as const) {
      drawing.shape(circle(lightX, -127, 7), { colorWidth: 3.5, fill, lineWidth: 3 });
    }
    drawing.shape(rectangle(robotHead, 0.12), {
      fill: Color.GRAY,
      shades: [{ fill: Color.GRAY_DARK, path: rightShade(robotHead) }],
    });
    drawing.shape(circle(-20, -222, 13), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
    drawing.shape(circle(20, -222, 13), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
    drawing.shape(circle(-20, -222, 5), { colorWidth: 3, fill: Color.DARK, lineWidth: 3 });
    drawing.shape(circle(20, -222, 5), { colorWidth: 3, fill: Color.DARK, lineWidth: 3 });
    drawing.line('M0 -260L0 -290', { colorWidth: 5, lineWidth: 4.5 });
    drawing.shape(circle(0, -296, 9), { colorWidth: 4, fill: Color.RED, lineWidth: 3.5 });
    for (const armLeft of [-84, 60] as const) {
      drawing.shape(rectangle({ height: 80, left: armLeft, top: -160, width: 24 }, 0.3), {
        colorWidth: 6,
        fill: Color.GRAY,
        lineWidth: 5,
      });
    }
  });
}

function drawToys(drawing: Drawing): void {
  teddy(drawing, { baseY: 420, centerX: 280, size: 0.5 });
  drawRobot(drawing);
  candyCane(drawing, { bottom: 420, left: 340, top: 230 });
  drawing.group({ left: 520, rotation: 20, scale: 0.4, top: 380 }, () => {
    drawing.shape(rectangle(truckBody, 0.08), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: rightShade(truckBody) }],
    });
    drawing.shape(rectangle({ height: 44, left: -40, top: -150, width: 50 }, 0.08), {
      colorWidth: 6,
      fill: Color.GREEN,
      lineWidth: 5,
    });
    for (const wheelX of [-34, 34] as const) {
      disc(drawing, {
        centerX: wheelX,
        centerY: -26,
        fill: Color.DARK,
        radius: 26,
        shade: Color.DARK_SHADE,
      });
    }
  });
  ball(drawing, {
    centerX: 210,
    centerY: 370,
    fill: Color.GREEN,
    radius: 40,
    shade: Color.GREEN_SHADE,
  });
}
