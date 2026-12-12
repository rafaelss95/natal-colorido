import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, ellipsePoints, scallopsAlong, star } from '#drawing/kit/path.ts';
import { gumdrop, lollipop, peppermint } from '#drawing/parts/candy.ts';
import { candyCane } from '#drawing/parts/decorations.ts';
import { gingerbread } from '#drawing/parts/gingerbread.ts';
import { cloud, skySprinkle } from '#drawing/parts/sky.ts';

enum CandyColor {
  COOKIE = '#e0a95e',
  COOKIE_SHADE = '#c58a40',
  FROSTING = '#fde3ec',
  FROSTING_EDGE = '#f2b6c9',
  FROSTING_LIGHT = '#fff4f8',
  FROSTING_SHADE = '#f8c9d9',
}

const hills = [
  { centerX: 60, centerY: 420, radius: 120 },
  { centerX: 680, centerY: 400, radius: 130 },
] as const;
const stones = [
  { centerX: 360, centerY: 880, radius: 70 },
  { centerX: 380, centerY: 790, radius: 56 },
  { centerX: 350, centerY: 710, radius: 46 },
  { centerX: 380, centerY: 640, radius: 36 },
  { centerX: 360, centerY: 585, radius: 28 },
] as const;
const gumdrops = [
  { centerX: 90, centerY: 840, fill: Color.RED, radius: 30, shade: Color.RED_SHADE },
  { centerX: 160, centerY: 880, fill: Color.GREEN, radius: 24, shade: Color.GREEN_SHADE },
  { centerX: 600, centerY: 860, fill: Color.GOLD, radius: 30, shade: Color.GOLD_SHADE },
  { centerX: 680, centerY: 830, fill: Color.PURPLE, radius: 22, shade: Color.PURPLE_SHADE },
] as const;
const skyPoints = [
  [60, 50],
  [200, 90],
  [360, 40],
  [520, 90],
  [670, 50],
  [120, 230],
  [600, 240],
] as const;

export function drawCandyLand(): Drawing {
  const drawing = new Drawing(720, 900);
  drawLandscape(drawing);
  drawForeground(drawing);
  return drawing;
}

function drawLandscape(drawing: Drawing): void {
  skySprinkle(drawing, skyPoints, 121);
  cloud(drawing, {
    centerX: 360,
    centerY: 170,
    fill: CandyColor.FROSTING,
    shade: CandyColor.FROSTING_SHADE,
    width: 160,
  });
  for (const { centerX, centerY, radius } of hills) {
    drawing.shape(circle(centerX, centerY + 120, radius), {
      colorWidth: 6,
      fill: CandyColor.FROSTING,
      lineWidth: 5,
    });
  }
  drawing.shape('M-10 520C150 480 300 500 420 520C560 490 650 490 730 500L730 910L-10 910Z', {
    colorWidth: 5,
    fill: CandyColor.FROSTING_LIGHT,
    lineWidth: 4.5,
    shades: [{ fill: CandyColor.FROSTING, path: 'M-10 720L730 720L730 910L-10 910Z' }],
    stroke: CandyColor.FROSTING_EDGE,
  });
  drawSweets(drawing);
}

function drawSweets(drawing: Drawing): void {
  drawCandyTree(drawing, {
    baseY: 560,
    centerX: 90,
    fill: Color.GREEN,
    height: 300,
    shade: Color.GREEN_SHADE,
  });
  drawCandyTree(drawing, {
    baseY: 560,
    centerX: 640,
    fill: Color.PINK,
    height: 340,
    shade: Color.PINK_SHADE,
  });
  lollipop(drawing, {
    centerX: 230,
    centerY: 420,
    fill: Color.RED,
    radius: 46,
    shade: Color.WHITE,
    stickBottom: 560,
  });
  lollipop(drawing, {
    centerX: 500,
    centerY: 400,
    fill: Color.PURPLE,
    radius: 52,
    shade: Color.WHITE,
    stickBottom: 560,
  });
}

function drawForeground(drawing: Drawing): void {
  for (const { centerX, centerY, radius } of stones) {
    drawing.shape(ellipse(centerX, centerY, radius, radius * 0.4), {
      colorWidth: 5,
      fill: CandyColor.COOKIE,
      lineWidth: 4.5,
      shades: [
        {
          fill: CandyColor.COOKIE_SHADE,
          path: ellipse(centerX + 6, centerY + 4, radius, radius * 0.4),
        },
      ],
    });
    for (const offset of [-radius * 0.4, 0, radius * 0.4]) {
      drawing.shape(circle(centerX + offset, centerY, 3), {
        colorWidth: 2.5,
        fill: Color.WHITE,
        lineWidth: 2.5,
      });
    }
  }
  gingerbread(drawing, { centerX: 230, size: 0.9, top: 620 });
  gingerbread(drawing, {
    centerX: 520,
    fill: CandyColor.COOKIE_SHADE,
    shade: Color.BROWN,
    size: 0.7,
    top: 650,
  });
  for (const options of gumdrops) {
    gumdrop(drawing, options);
  }
  peppermint(drawing, { centerX: 250, centerY: 860, radius: 34 });
  peppermint(drawing, { centerX: 470, centerY: 870, radius: 30 });
  candyCane(drawing, { bottom: 760, left: 40, top: 600 });
  candyCane(drawing, { bottom: 780, isFlipped: true, left: 690, top: 620 });
}

function drawCandyTree(drawing: Drawing, options: CandyTreeOptions): void {
  const { baseY, centerX, height } = options;
  drawing.tube(svgPath`M${centerX} ${baseY}L${centerX} ${baseY - height * 0.4}`, {
    fill: Color.WHITE,
    innerWidth: 16,
  });
  for (
    let stripeY = Math.trunc(baseY - height * 0.4) + 10;
    stripeY < Math.trunc(baseY) - 6;
    stripeY += 18
  ) {
    drawing.line(svgPath`M${centerX - 7} ${stripeY + 6}L${centerX + 7} ${stripeY - 4}`, {
      color: Color.RED,
      colorWidth: 6,
      lineWidth: 3.5,
    });
  }
  for (const [index, radius] of [height * 0.3, height * 0.24, height * 0.18].entries()) {
    const centerY = baseY - height * 0.45 - index * height * 0.2;
    const crown = ellipsePoints({
      centerX,
      centerY,
      count: 10,
      radiusX: radius,
      radiusY: radius * 0.55,
    });
    drawing.shape(scallopsAlong(crown, radius * 0.22), {
      fill: options.fill,
      shades: [
        { fill: options.shade, path: ellipse(centerX + 10, centerY + 10, radius, radius * 0.55) },
      ],
    });
    for (let step = 0; step < 3; step += 1) {
      const dotX = centerX - radius * 0.5 + step * radius * 0.5;
      drawing.shape(circle(dotX, centerY + 4, 5), {
        colorWidth: 3.5,
        fill: Color.WHITE,
        lineWidth: 3,
      });
    }
  }
  drawing.shape(star(centerX, baseY - height * 0.95, 20, 9), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
}

type CandyTreeOptions = {
  baseY: number;
  centerX: number;
  fill: string;
  height: number;
  shade: string;
};
