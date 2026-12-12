import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, ellipsePoints, scallopsAlong, star } from '#drawing/kit/path.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';
import { snowflake } from '#drawing/parts/sky.ts';

enum TeddyColor {
  FUR = '#b0743c',
  FUR_SHADE = '#8c5a2b',
  MUZZLE = '#e8c497',
}

const bigStars = [
  { centerX: 90, centerY: 110, size: 30 },
  { centerX: 640, centerY: 330, size: 26 },
  { centerX: 110, centerY: 420, size: 22 },
  { centerX: 560, centerY: 40, size: 20 },
  { centerX: 360, centerY: 60, size: 18 },
] as const;
const skyFlakes = [
  [40, 260],
  [680, 250],
  [200, 90],
  [520, 90],
] as const;
const pines = [
  { baseY: 790, centerX: 90, height: 230, width: 110 },
  { baseY: 790, centerX: 640, height: 240, width: 114 },
] as const;
const giftStars = [
  [40, 110],
  [170, 110],
  [40, 160],
  [170, 160],
] as const;
const bigPresent = {
  fill: Color.GREEN,
  height: 190,
  left: 252,
  ribbon: Color.RED,
  ribbonShade: Color.RED_SHADE,
  shade: Color.GREEN_SHADE,
  top: 540,
  width: 216,
} as const;
const sidePresents = [
  { fill: Color.BLUE, height: 96, left: 40, shade: Color.BLUE_SHADE, top: 700, width: 110 },
  {
    fill: Color.GOLD,
    height: 60,
    left: 70,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    shade: Color.GOLD_SHADE,
    top: 640,
    width: 60,
  },
] as const;
const feet = [
  { centerX: 262, padX: 250 },
  { centerX: 458, padX: 470 },
] as const;
const candyCanes = [
  { direction: 1, left: 590 },
  { direction: -1, left: 630 },
] as const;
const groundFlakes = [
  { centerX: 120, centerY: 860, size: 10 },
  { centerX: 360, centerY: 862, size: 12 },
  { centerX: 560, centerY: 864, size: 10 },
] as const;
const lightPoints = [
  [-10, 20],
  [240, 40],
  [480, 20],
  [730, 40],
] as const;

export function drawTeddy(): Drawing {
  const drawing = new Drawing(720, 900);
  for (const { centerX, centerY, size } of bigStars) {
    drawing.shape(star(centerX, centerY, size, size * 0.45), {
      colorWidth: 6,
      fill: Color.GOLD,
      lineWidth: 5.5,
      shades: [
        {
          fill: Color.GOLD_SHADE,
          path: star(centerX + size * 0.18, centerY + size * 0.18, size, size * 0.45),
        },
      ],
    });
  }
  stringLights(drawing, { points: lightPoints, seed: 18 });
  for (const [centerX, centerY] of skyFlakes) {
    snowflake(drawing, { centerX, centerY, size: 14, strokeWidth: 4 });
  }
  ground(drawing, 790);
  for (const tree of pines) {
    pine(drawing, tree);
  }
  drawBody(drawing);
  drawHead(drawing);
  drawPresents(drawing);
  for (const flake of groundFlakes) {
    snowflake(drawing, { ...flake, strokeWidth: 4 });
  }
  return drawing;
}

function drawBody(drawing: Drawing): void {
  drawing.shape(ellipse(360, 610, 160, 170), {
    fill: TeddyColor.FUR,
    shades: [{ fill: TeddyColor.FUR_SHADE, path: ellipse(400, 630, 150, 166) }],
  });
  drawing.shape(ellipse(360, 640, 96, 110), {
    colorWidth: 6,
    fill: TeddyColor.MUZZLE,
    lineWidth: 5,
  });
}

function drawHead(drawing: Drawing): void {
  drawing.shape(circle(360, 330, 150), {
    fill: TeddyColor.FUR,
    shades: [{ fill: TeddyColor.FUR_SHADE, path: circle(390, 350, 146) }],
  });
  drawing.shape(ellipse(360, 392, 64, 50), {
    colorWidth: 6,
    fill: TeddyColor.MUZZLE,
    lineWidth: 5,
  });
  drawing.shape(ellipse(360, 370, 24, 17), {
    fill: Color.OUTLINE,
    lineFill: Color.OUTLINE,
    stroke: null,
  });
  drawing.paint(ellipse(352, 364, 7, 4), { fill: Color.WHITE });
  drawing.line('M360 386L360 404M336 408Q360 428 384 408', { colorWidth: 6, lineWidth: 5.5 });
  cuteEye(drawing, { centerX: 304, centerY: 310, radiusX: 15, radiusY: 20 });
  cuteEye(drawing, { centerX: 416, centerY: 310, radiusX: 15, radiusY: 20 });
  cheek(drawing, { centerX: 276, centerY: 368, radiusX: 22, radiusY: 14 });
  cheek(drawing, { centerX: 444, centerY: 368, radiusX: 22, radiusY: 14 });
  drawing.shape(
    'M214 260C220 160 300 112 380 118C460 124 520 170 560 120C600 90 620 140 590 170C570 190 530 200 508 260Z',
    {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: 'M450 100L640 100L640 270L470 270Z' }],
    },
  );
  for (const earX of [226, 494] as const) {
    drawing.shape(circle(earX, 214, 52), {
      fill: TeddyColor.FUR,
      shades: [{ fill: TeddyColor.FUR_SHADE, path: circle(earX + 12, 226, 50) }],
    });
    drawing.shape(circle(earX, 214, 27), { colorWidth: 6, fill: TeddyColor.MUZZLE, lineWidth: 5 });
  }
  drawing.shape(cornerBox({ bottom: 296, left: 196, right: 524, top: 240 }, 0.45), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: 'M196 278L524 278L524 300L196 300Z' }],
  });
  const pompom = ellipsePoints({ centerX: 604, centerY: 156, count: 9, radiusX: 36, radiusY: 34 });
  drawing.shape(scallopsAlong(pompom, 10), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: circle(616, 168, 34) }],
  });
}

function drawPresents(drawing: Drawing): void {
  gift(drawing, bigPresent);
  for (const [offsetX, offsetY] of giftStars) {
    drawing.shape(star(bigPresent.left + offsetX, bigPresent.top + offsetY, 14, 6.3), {
      colorWidth: 4.5,
      fill: Color.GOLD,
      lineWidth: 4,
    });
  }
  for (const centerX of [232, 488] as const) {
    drawing.shape(ellipse(centerX, 610, 52, 38), {
      fill: TeddyColor.FUR,
      shades: [{ fill: TeddyColor.FUR_SHADE, path: ellipse(centerX + 8, 618, 50, 36) }],
    });
  }
  for (const { centerX, padX } of feet) {
    drawing.shape(ellipse(centerX, 768, 68, 46), {
      fill: TeddyColor.FUR,
      shades: [{ fill: TeddyColor.FUR_SHADE, path: ellipse(centerX + 14, 778, 64, 42) }],
    });
    drawing.shape(ellipse(padX, 770, 34, 26), {
      colorWidth: 6,
      fill: TeddyColor.MUZZLE,
      lineWidth: 5,
    });
    for (const offset of [-16, 0, 16] as const) {
      drawing.shape(circle(padX + offset, 744, 7), {
        colorWidth: 4,
        fill: TeddyColor.MUZZLE,
        lineWidth: 3.5,
      });
    }
  }
  for (const present of sidePresents) {
    gift(drawing, present);
  }
  drawCandyCanes(drawing);
}

function drawCandyCanes(drawing: Drawing): void {
  for (const { direction, left } of candyCanes) {
    const sweep = direction > 0 ? 1 : 0;
    drawing.tube(
      svgPath`M${left} 800L${left} 680A20 20 0 0 ${sweep} ${left + 40 * direction} 680`,
      { fill: Color.WHITE, innerWidth: 16 },
    );
    for (let stripeY = 694; stripeY < 796; stripeY += 18) {
      drawing.line(svgPath`M${left - 8} ${stripeY + 8}L${left + 8} ${stripeY - 6}`, {
        color: Color.RED,
        colorWidth: 6,
        lineWidth: 4,
      });
    }
  }
}
