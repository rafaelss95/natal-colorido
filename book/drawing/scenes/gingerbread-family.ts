import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { stringLights, wreath } from '#drawing/parts/decorations.ts';
import { gingerbread } from '#drawing/parts/gingerbread.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { windowNight } from '#drawing/parts/toys.ts';

enum BakeryColor {
  CLOTH = '#f0f4f7',
  CLOTH_SHADE = '#dfe6ec',
  CLOTH_STRIPE = '#e3eef5',
  COOKIE = '#e0a95e',
  COOKIE_SHADE = '#c58a40',
  PAPER = '#fff8ef',
  WALL = '#fff1d6',
  WALL_SHADE = '#f7e0b5',
}

const shelf = { height: 20, left: 330, top: 240, width: 340 } as const;
const jars = [
  { centerX: 380, fill: Color.RED, shade: Color.RED_SHADE },
  { centerX: 480, fill: Color.GREEN, shade: Color.GREEN_SHADE },
  { centerX: 600, fill: Color.BLUE, shade: Color.BLUE_SHADE },
] as const;
const tray = { height: 280, left: 130, top: 600, width: 460 } as const;
const starCookies = [
  [190, 840],
  [330, 850],
  [550, 650],
] as const;
const sprinkleColors = [
  Color.RED,
  Color.GREEN,
  Color.GOLD,
  Color.BLUE,
  Color.PURPLE,
  Color.PINK,
  Color.RED,
] as const;
const lightPoints = [
  [-10, 30],
  [240, 50],
  [480, 30],
  [730, 50],
] as const;

export function drawGingerbreadFamily(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 560L-10 560Z', {
    fill: BakeryColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let row = 0; row * 60 + 30 < 560; row += 1) {
    const dotY = 30 + row * 60;
    for (let dotX = 30 + (row % 2 === 1 ? 30 : 0); dotX < 730; dotX += 60) {
      drawing.paint(circle(dotX, dotY, 7), { fill: BakeryColor.WALL_SHADE });
    }
  }
  stringLights(drawing, { points: lightPoints, seed: 16 });
  windowNight(drawing, { height: 230, left: 60, top: 110, width: 210 });
  drawShelf(drawing);
  wreath(drawing, { centerX: 500, centerY: 410, radius: 82 });
  drawing.shape('M-10 560L730 560L730 910L-10 910Z', {
    fill: BakeryColor.CLOTH,
    shades: [{ fill: BakeryColor.CLOTH_SHADE, path: 'M-10 760L730 760L730 910L-10 910Z' }],
  });
  for (let stripeX = -10; stripeX < 730; stripeX += 60) {
    drawing.line(svgPath`M${stripeX} 560L${stripeX} 910`, {
      color: BakeryColor.CLOTH_STRIPE,
      colorWidth: 20,
      lineWidth: 0.1,
      only: Version.COLOR,
    });
  }
  drawTray(drawing);
  drawIcingBag(drawing, 640, 700, 25);
  drawBowl(drawing, 90, 880, 120);
  drawing.shape(rectangle({ height: 80, left: 600, top: 800, width: 110 }, 0.3), {
    colorWidth: 6,
    fill: Color.WOOD,
    lineWidth: 5,
  });
  drawing.line('M610 820L700 820M610 840L700 840M610 860L700 860', {
    color: Color.WOOD_SHADE,
    colorWidth: 4,
    lineWidth: 3.5,
  });
  return drawing;
}

function drawBowl(drawing: Drawing, centerX: number, baseY: number, width: number): void {
  drawing.shape(
    svgPath`M${centerX - width / 2} ${baseY - width * 0.4}L${centerX + width / 2} ${baseY - width * 0.4}C${centerX + width / 2} ${baseY - width * 0.05} ${centerX + width * 0.3} ${baseY} ${centerX} ${baseY}C${centerX - width * 0.3} ${baseY} ${centerX - width / 2} ${baseY - width * 0.05} ${centerX - width / 2} ${baseY - width * 0.4}Z`,
    {
      fill: Color.BLUE,
      shades: [
        {
          fill: Color.BLUE_SHADE,
          path: svgPath`M${centerX + width * 0.15} ${baseY - width}L${centerX + width} ${baseY - width}L${centerX + width} ${baseY + 10}L${centerX + width * 0.15} ${baseY + 10}Z`,
        },
      ],
    },
  );
  drawing.shape(ellipse(centerX, baseY - width * 0.4, width / 2, width * 0.1), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  for (let index = 0; index < 7; index += 1) {
    const sprinkleX = centerX - width * 0.35 + index * width * 0.11;
    drawing.shape(
      rectangle(
        { height: 14, left: sprinkleX - 4, top: baseY - width * 0.44 - (index % 2) * 5, width: 8 },
        0.4,
      ),
      { colorWidth: 3, fill: itemAt(sprinkleColors, index), lineWidth: 3 },
    );
  }
}

function drawIcingBag(drawing: Drawing, centerX: number, centerY: number, angle: number): void {
  drawing.group({ left: centerX, rotation: angle, top: centerY }, () => {
    drawing.shape('M-40 -90L40 -90L6 20L-6 20Z', {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [{ fill: Color.ICING_SHADE, path: 'M10 -100L50 -100L50 30L10 30Z' }],
    });
    drawing.shape(rectangle({ height: 26, left: -46, top: -110, width: 92 }, 0.4), {
      colorWidth: 6,
      fill: Color.PINK,
      lineWidth: 5,
    });
    drawing.shape('M-6 20L6 20L0 40Z', { colorWidth: 4, fill: Color.GRAY, lineWidth: 3.5 });
  });
}

function drawShelf(drawing: Drawing): void {
  drawing.shape(rectangle(shelf, 0.2), {
    colorWidth: 6,
    fill: Color.WOOD,
    lineWidth: 5,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(shelf) }],
  });
  for (const { centerX, fill, shade } of jars) {
    const jar = { height: 90, left: centerX - 34, top: 150, width: 68 };
    drawing.shape(rectangle(jar, 0.15), {
      colorWidth: 6,
      fill,
      lineWidth: 5,
      shades: [{ fill: shade, path: rightShade(jar) }],
    });
    drawing.shape(rectangle({ height: 22, left: centerX - 40, top: 140, width: 80 }, 0.3), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
    });
    drawing.shape(star(centerX, 198, 16, 7), { colorWidth: 4, fill: Color.WHITE, lineWidth: 3.5 });
  }
}

function drawTray(drawing: Drawing): void {
  drawing.shape(rectangle(tray, 0.06), {
    fill: Color.GRAY,
    shades: [{ fill: Color.GRAY_DARK, path: rightShade(tray, 0.2) }],
  });
  drawing.shape(rectangle({ height: 240, left: 150, top: 620, width: 420 }, 0.05), {
    colorWidth: 5,
    fill: BakeryColor.PAPER,
    lineWidth: 4.5,
  });
  gingerbread(drawing, { centerX: 250, size: 1, top: 640 });
  gingerbread(drawing, {
    centerX: 400,
    fill: BakeryColor.COOKIE_SHADE,
    shade: Color.BROWN,
    size: 0.8,
    top: 660,
  });
  gingerbread(drawing, { centerX: 500, size: 0.6, top: 700 });
  for (const [centerX, centerY] of starCookies) {
    drawing.shape(star(centerX, centerY, 26, 12), {
      colorWidth: 5,
      fill: BakeryColor.COOKIE,
      lineWidth: 4.5,
      shades: [{ fill: BakeryColor.COOKIE_SHADE, path: star(centerX + 4, centerY + 4, 26, 12) }],
    });
    drawing.line(star(centerX, centerY, 15, 7), {
      color: Color.WHITE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
}
