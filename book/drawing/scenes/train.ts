import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import {
  circle,
  degreesToRadians,
  ellipse,
  ellipsePoints,
  fixed,
  scallopsAlong,
  star,
} from '#drawing/kit/path.ts';
import { cuteEye } from '#drawing/parts/face.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { pine } from '#drawing/parts/landscape.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';
import { snowDots, snowflake, sparkleStar } from '#drawing/parts/sky.ts';

enum TrainColor {
  MUZZLE = '#d8a46c',
  SMOKE = '#e3e8ee',
  SMOKE_SHADE = '#cfd6df',
  STEEL = '#5b6573',
  WINDOW = '#bfe3f7',
}

const sparkles = [
  { centerX: 70, centerY: 80, size: 20 },
  { centerX: 330, centerY: 60, size: 18 },
  { centerX: 470, centerY: 130, size: 22 },
  { centerX: 630, centerY: 70, size: 16 },
  { centerX: 560, centerY: 260, size: 12 },
  { centerX: 400, centerY: 300, size: 12 },
  { centerX: 90, centerY: 200, size: 12 },
] as const;
const dots = [
  { centerX: 260, centerY: 220, radius: 6 },
  { centerX: 560, centerY: 250, radius: 6 },
  { centerX: 40, centerY: 200, radius: 5 },
  { centerX: 400, centerY: 220, radius: 5 },
  { centerX: 690, centerY: 340, radius: 6 },
] as const;
const pines = [
  { baseY: 560, centerX: 80, height: 220, width: 96 },
  { baseY: 520, centerX: 650, height: 230, width: 100 },
  { baseY: 600, centerX: 40, height: 150, width: 66 },
] as const;
const smokePuffs = [
  { centerX: 236, centerY: 410, radius: 22 },
  { centerX: 206, centerY: 358, radius: 28 },
  { centerX: 226, centerY: 296, radius: 24 },
  { centerX: 186, centerY: 244, radius: 18 },
] as const;
const engineWheels = [
  { centerX: 230, centerY: 730, fill: Color.RED, radius: 40, shade: Color.RED_SHADE },
  { centerX: 340, centerY: 730, fill: Color.RED, radius: 40, shade: Color.RED_SHADE },
  { centerX: 500, centerY: 736, fill: Color.RED, radius: 34, shade: Color.RED_SHADE },
] as const;
const wagonWheels = [
  { centerX: 628, centerY: 734, fill: Color.BLUE, radius: 26, shade: Color.BLUE_SHADE },
  { centerX: 682, centerY: 734, fill: Color.BLUE, radius: 26, shade: Color.BLUE_SHADE },
] as const;
const groundFlakes = [
  { centerX: 120, size: 9 },
  { centerX: 300, size: 12 },
  { centerX: 440, size: 10 },
  { centerX: 660, size: 12 },
] as const;

export function drawTrain(): Drawing {
  const drawing = new Drawing(720, 900);
  for (const sparkle of sparkles) {
    sparkleStar(drawing, sparkle);
  }
  snowDots(drawing, dots);
  drawing.shape('M-10 560C100 500 220 520 330 560C430 520 560 500 730 540L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [
      {
        fill: Color.SNOW_SHADE,
        path: 'M-10 700C120 680 260 700 380 700C500 700 620 680 730 690L730 910L-10 910Z',
      },
    ],
    stroke: Color.SNOW_EDGE,
  });
  for (const tree of pines) {
    pine(drawing, tree);
  }
  drawTracks(drawing);
  for (const { centerX, centerY, radius } of smokePuffs) {
    const puff = ellipsePoints({
      centerX,
      centerY,
      count: 7,
      radiusX: radius,
      radiusY: radius * 0.8,
    });
    drawing.shape(scallopsAlong(puff, radius * 0.32), {
      colorWidth: 5,
      fill: TrainColor.SMOKE,
      lineWidth: 4.5,
      shades: [{ fill: TrainColor.SMOKE_SHADE, path: circle(centerX + 6, centerY + 6, radius) }],
    });
  }
  drawLocomotive(drawing);
  return drawing;
}

function drawLocomotive(drawing: Drawing): void {
  drawCab(drawing);
  drawBoiler(drawing);
  for (const wheelOptions of engineWheels) {
    wheel(drawing, wheelOptions);
  }
  drawing.line('M230 730L340 730', { color: Color.GOLD_SHADE, colorWidth: 9, lineWidth: 6 });
  drawing.line('M580 680L600 680', { color: TrainColor.STEEL, colorWidth: 8, lineWidth: 6 });
  drawWagon(drawing, { height: 100, left: 600, top: 600, width: 108 });
  gift(drawing, {
    fill: Color.GOLD,
    height: 56,
    left: 610,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    shade: Color.GOLD_SHADE,
    top: 534,
    width: 48,
  });
  gift(drawing, {
    fill: Color.BLUE,
    height: 38,
    left: 662,
    shade: Color.BLUE_SHADE,
    top: 552,
    width: 40,
  });
  for (const wheelOptions of wagonWheels) {
    wheel(drawing, wheelOptions);
  }
  for (const { centerX, size } of groundFlakes) {
    snowflake(drawing, { centerX, centerY: 860, size, strokeWidth: 4 });
  }
}

function drawBoiler(drawing: Drawing): void {
  drawing.shape(
    'M190 560L430 560L430 690L190 690C164 690 150 660 150 625C150 590 164 560 190 560Z',
    {
      fill: Color.BLUE,
      shades: [{ fill: Color.BLUE_SHADE, path: 'M150 650L430 650L430 700L150 700Z' }],
    },
  );
  for (const bandX of [240, 300, 360] as const) {
    drawing.shape(cornerBox({ bottom: 694, left: bandX - 6, right: bandX + 6, top: 556 }, 0.3), {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
    });
  }
  drawing.shape(circle(178, 625, 26), {
    colorWidth: 6,
    fill: Color.GOLD_LIGHT,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD, path: circle(184, 631, 24) }],
  });
  drawing.shape(cornerBox({ bottom: 564, left: 214, right: 262, top: 470 }, 0.1), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M246 460L270 460L270 570L246 570Z' }],
  });
  drawing.shape(cornerBox({ bottom: 480, left: 200, right: 276, top: 452 }, 0.3), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
    shades: [{ fill: Color.GOLD_SHADE, path: 'M200 472L276 472L276 484L200 484Z' }],
  });
  drawing.shape(cornerBox({ bottom: 564, left: 320, right: 360, top: 520 }, 0.3), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
  drawing.shape('M150 690L120 742L190 742L196 690Z', {
    colorWidth: 6,
    fill: TrainColor.STEEL,
    lineWidth: 5,
  });
  for (let grillX = 132; grillX < 190; grillX += 14) {
    drawing.line(svgPath`M${grillX} 742L${grillX + 10} 700`, {
      color: Color.GRAY,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
}

function drawCab(drawing: Drawing): void {
  drawing.shape(cornerBox({ bottom: 690, left: 430, right: 580, top: 470 }, 0.05), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M550 460L600 460L600 700L550 700Z' }],
  });
  drawing.shape(cornerBox({ bottom: 476, left: 410, right: 600, top: 440 }, 0.3), {
    fill: Color.GREEN,
    shades: [{ fill: Color.GREEN_SHADE, path: 'M410 464L600 464L600 480L410 480Z' }],
  });
  drawing.shape(cornerBox({ bottom: 576, left: 456, right: 554, top: 500 }, 0.1), {
    colorWidth: 6,
    fill: TrainColor.WINDOW,
    lineWidth: 5,
    shades: [{ fill: Color.WHITE, path: 'M456 548L554 548L554 576L456 576Z' }],
  });
  const teddyX = 505;
  const teddyY = 556;
  drawing.shape(circle(teddyX - 22, teddyY - 30, 11), {
    colorWidth: 4.5,
    fill: Color.BROWN,
    lineWidth: 4,
  });
  drawing.shape(circle(teddyX + 22, teddyY - 30, 11), {
    colorWidth: 4.5,
    fill: Color.BROWN,
    lineWidth: 4,
  });
  drawing.shape(circle(teddyX, teddyY - 8, 30), {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: circle(teddyX + 8, teddyY, 28) }],
  });
  drawing.shape(ellipse(teddyX, teddyY + 4, 13, 10), {
    colorWidth: 4,
    fill: TrainColor.MUZZLE,
    lineWidth: 3.5,
  });
  drawing.paint(ellipse(teddyX, teddyY, 4, 3), { fill: Color.OUTLINE, isInBothVersions: true });
  cuteEye(drawing, { centerX: teddyX - 11, centerY: teddyY - 16, radiusX: 4, radiusY: 5.5 });
  cuteEye(drawing, { centerX: teddyX + 11, centerY: teddyY - 16, radiusX: 4, radiusY: 5.5 });
  drawing.shape(cornerBox({ bottom: 576, left: 456, right: 554, top: 500 }, 0.1), {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 5,
    stroke: Color.OUTLINE,
  });
}

function drawTracks(drawing: Drawing): void {
  drawing.line('M-10 768L730 768', { color: TrainColor.STEEL, colorWidth: 10, lineWidth: 6 });
  drawing.line('M-10 800L730 800', { color: TrainColor.STEEL, colorWidth: 10, lineWidth: 6 });
  for (let tieX = 10; tieX < 730; tieX += 46) {
    drawing.shape(cornerBox({ bottom: 810, left: tieX - 8, right: tieX + 8, top: 760 }, 0.2), {
      colorWidth: 4.5,
      fill: Color.BROWN,
      lineWidth: 4,
    });
  }
  drawing.line('M-10 768L730 768', { color: TrainColor.STEEL, colorWidth: 8, lineWidth: 5 });
  drawing.line('M-10 800L730 800', { color: TrainColor.STEEL, colorWidth: 8, lineWidth: 5 });
}

function drawWagon(drawing: Drawing, { height, left, top, width }: WagonFrame): void {
  drawing.shape(cornerBox({ bottom: top + height, left, right: left + width, top }, 0.06), {
    fill: Color.GREEN,
    shades: [
      {
        fill: Color.GREEN_SHADE,
        path: svgPath`M${left + width * 0.75} ${top - 6}L${left + width + 6} ${top - 6}L${left + width + 6} ${top + height + 6}L${left + width * 0.75} ${top + height + 6}Z`,
      },
    ],
  });
  drawing.shape(
    cornerBox({ bottom: top + 10, left: left - 8, right: left + width + 8, top: top - 8 }, 0.3),
    {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.GOLD_SHADE,
          path: svgPath`M${left - 8} ${top + 4}L${left + width + 8} ${top + 4}L${left + width + 8} ${top + 12}L${left - 8} ${top + 12}Z`,
        },
      ],
    },
  );
  for (let index = 0; index < 3; index += 1) {
    const starX = left + width * (0.22 + index * 0.28);
    drawing.shape(star(starX, top + height * 0.55, 13, 5.8), {
      colorWidth: 4.5,
      fill: Color.WHITE,
      lineWidth: 4,
    });
  }
}

function wheel(drawing: Drawing, { centerX, centerY, fill, radius, shade }: WheelOptions): void {
  drawing.shape(circle(centerX, centerY, radius), {
    fill,
    shades: [{ fill: shade, path: circle(centerX + radius * 0.2, centerY + radius * 0.2, radius) }],
  });
  drawing.shape(circle(centerX, centerY, radius * 0.35), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
  for (let index = 0; index < 4; index += 1) {
    const angle = degreesToRadians(index * 45);
    const spokeX = radius * 0.85 * Math.cos(angle);
    const spokeY = radius * 0.85 * Math.sin(angle);
    drawing.line(
      `M${fixed(centerX - spokeX)} ${fixed(centerY - spokeY)}L${fixed(centerX + spokeX)} ${fixed(centerY + spokeY)}`,
      { color: shade, colorWidth: 4, lineWidth: 3.5 },
    );
  }
  drawing.shape(circle(centerX, centerY, radius * 0.35), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
}

type WagonFrame = { height: number; left: number; top: number; width: number };

type WheelOptions = {
  centerX: number;
  centerY: number;
  fill: string;
  radius: number;
  shade: string;
};
