import type { Point } from '#drawing/kit/path.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { cycleItem } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import {
  circle,
  degreesToRadians,
  ellipse,
  ellipsePoints,
  polygon,
  rectanglePoints,
  scallopsAlong,
} from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { gumdrop, lollipop, peppermint } from '#drawing/parts/candy.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { pine } from '#drawing/parts/landscape.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';
import { snowDots, sparkleStar } from '#drawing/parts/sky.ts';

enum HouseColor {
  CHOCOLATE = '#3a2210',
  ROOF = '#6e3d1c',
  ROOF_SHADE = '#55301a',
  SMOKE = '#e3e8ee',
  SMOKE_SHADE = '#cfd6df',
}

const dots = [
  { centerX: 60, centerY: 90, radius: 6 },
  { centerX: 140, centerY: 170, radius: 5 },
  { centerX: 250, centerY: 70, radius: 5 },
  { centerX: 470, centerY: 60, radius: 6 },
  { centerX: 610, centerY: 110, radius: 6 },
  { centerX: 680, centerY: 230, radius: 5 },
  { centerX: 40, centerY: 300, radius: 5 },
  { centerX: 650, centerY: 360, radius: 6 },
  { centerX: 100, centerY: 400, radius: 5 },
] as const;
const sparkles = [
  { centerX: 180, centerY: 110, size: 18 },
  { centerX: 560, centerY: 170, size: 14 },
  { centerX: 540, centerY: 60, size: 10 },
  { centerX: 90, centerY: 230, size: 11 },
] as const;
const smokePuffs = [
  { centerX: 470, centerY: 214, radius: 18 },
  { centerX: 490, centerY: 178, radius: 22 },
  { centerX: 476, centerY: 136, radius: 16 },
] as const;
const gumdropColors = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GREEN, shade: Color.GREEN_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
  { fill: Color.BLUE, shade: Color.BLUE_SHADE },
] as const;
const gumdropShares = [0.2, 0.38, 0.56, 0.74, 0.9] as const;
const candyCanes = [
  { direction: -1, left: 300 },
  { direction: 1, left: 420 },
] as const;
const windows = [
  { left: 222, right: 300 },
  { left: 420, right: 498 },
] as const;
const cookies = [
  { centerX: 360, centerY: 790 },
  { centerX: 334, centerY: 830 },
  { centerX: 372, centerY: 868 },
] as const;
const lollipops = [
  {
    centerX: 150,
    centerY: 610,
    fill: Color.RED,
    radius: 40,
    shade: Color.RED_SHADE,
    stickBottom: 770,
  },
  {
    centerX: 92,
    centerY: 676,
    fill: Color.BLUE,
    radius: 30,
    shade: Color.BLUE_SHADE,
    stickBottom: 790,
  },
] as const;
const buttons = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GREEN, shade: Color.GREEN_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
] as const;

export function drawGingerbreadHouse(): Drawing {
  const drawing = new Drawing(720, 900);
  drawScenery(drawing);
  drawChimney(drawing);
  drawWalls(drawing);
  drawRoof(drawing);
  drawGumdrops(drawing);
  drawCandyCanes(drawing);
  drawWindows(drawing);
  drawDoor(drawing);
  peppermint(drawing, { centerX: 250, centerY: 706, radius: 26 });
  peppermint(drawing, { centerX: 470, centerY: 706, radius: 26 });
  drawCookies(drawing);
  for (const options of lollipops) {
    lollipop(drawing, options);
  }
  drawGingerbreadMan(drawing, 598, 556);
  return drawing;
}

function drawScenery(drawing: Drawing): void {
  snowDots(drawing, dots);
  for (const sparkle of sparkles) {
    sparkleStar(drawing, sparkle);
  }
  drawing.shape('M630 50a46 46 0 1 0 28 84a38 38 0 1 1 -28 -84Z', {
    colorWidth: 6,
    fill: Color.GOLD_LIGHT,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD, path: 'M650 50a46 46 0 1 0 28 84L690 140L690 40Z' }],
  });
  pine(drawing, { baseY: 700, centerX: 70, height: 250, width: 110 });
  pine(drawing, { baseY: 705, centerX: 655, height: 230, width: 100 });
  drawing.shape(
    'M-10 740C80 722 170 730 250 744C340 760 420 736 500 740C590 746 650 728 730 738L730 910L-10 910Z',
    {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.SNOW_SHADE,
          path: 'M-10 840C120 820 260 836 380 840C500 844 620 826 730 832L730 910L-10 910Z',
        },
      ],
      stroke: Color.SNOW_EDGE,
    },
  );
}

function drawCandyCanes(drawing: Drawing): void {
  for (const { direction, left } of candyCanes) {
    const sweep = direction > 0 ? 1 : 0;
    drawing.tube(
      svgPath`M${left} 760L${left} 690A14 14 0 0 ${sweep} ${left + 28 * direction} 690`,
      { fill: Color.WHITE, innerWidth: 12 },
    );
    for (let stripeY = 700; stripeY < 756; stripeY += 14) {
      drawing.line(svgPath`M${left - 6} ${stripeY + 6}L${left + 6} ${stripeY - 4}`, {
        color: Color.RED,
        colorWidth: 5,
        lineWidth: 3.5,
      });
    }
  }
}

function drawChimney(drawing: Drawing): void {
  drawing.shape(cornerBox({ bottom: 380, left: 428, right: 484, top: 268 }, 0.06), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M466 250L500 250L500 390L466 390Z' }],
  });
  drawing.shape(
    scallopsAlong(rectanglePoints({ height: 22, left: 418, step: 12, top: 252, width: 76 }), 5),
    {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [{ fill: Color.ICING_SHADE, path: 'M410 270L500 270L500 280L410 280Z' }],
    },
  );
  for (const { centerX, centerY, radius } of smokePuffs) {
    const puff = ellipsePoints({
      centerX,
      centerY,
      count: 7,
      radiusX: radius,
      radiusY: radius * 0.8,
    });
    drawing.shape(scallopsAlong(puff, 6), {
      colorWidth: 5,
      fill: HouseColor.SMOKE,
      lineWidth: 4.5,
      shades: [{ fill: HouseColor.SMOKE_SHADE, path: circle(centerX + 6, centerY + 6, radius) }],
    });
  }
}

function drawCookies(drawing: Drawing): void {
  for (const { centerX, centerY } of cookies) {
    drawing.shape(ellipse(centerX, centerY, 34, 14), {
      colorWidth: 5,
      fill: Color.BROWN,
      lineWidth: 4.5,
      shades: [{ fill: Color.BROWN_SHADE, path: ellipse(centerX + 6, centerY + 4, 32, 12) }],
    });
    for (const offset of [-14, 0, 14] as const) {
      drawing.paint(circle(centerX + offset, centerY - 2, 2.2), { fill: HouseColor.CHOCOLATE });
    }
  }
}

function drawDoor(drawing: Drawing): void {
  drawing.shape('M318 760L318 654A42 42 0 0 1 402 654L402 760Z', {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M372 600L420 600L420 770L372 770Z' }],
  });
  drawing.tube('M318 760L318 654A42 42 0 0 1 402 654L402 760', {
    fill: Color.WHITE,
    innerWidth: 12,
  });
  for (let index = 1; index < 9; index += 1) {
    const angle = degreesToRadians(180 + index * 22.5);
    const dotX = 360 + 42 * Math.cos(angle);
    const dotY = 654 + 42 * Math.sin(angle);
    drawing.paint(circle(dotX, dotY, 3), { fill: Color.RED });
  }
  drawing.shape(
    'M360 704C350 690 334 694 336 708C338 720 352 724 360 732C368 724 382 720 384 708C386 694 370 690 360 704Z',
    {
      colorWidth: 5,
      fill: Color.PINK,
      lineWidth: 4.5,
      shades: [{ fill: Color.PINK_SHADE, path: 'M372 694L392 694L392 736L372 736Z' }],
    },
  );
  drawing.shape(circle(390, 724, 6), { colorWidth: 4.5, fill: Color.GOLD, lineWidth: 4 });
}

function drawGingerbreadMan(drawing: Drawing, centerX: number, top: number): void {
  const headY = top + 38;
  drawing.tube(svgPath`M${centerX - 26} ${top + 100}L${centerX - 66} ${top + 82}`, {
    fill: Color.BROWN,
    innerWidth: 30,
  });
  drawing.tube(svgPath`M${centerX + 26} ${top + 100}L${centerX + 66} ${top + 116}`, {
    fill: Color.BROWN,
    innerWidth: 30,
  });
  drawing.tube(svgPath`M${centerX - 18} ${top + 150}L${centerX - 34} ${top + 208}`, {
    fill: Color.BROWN,
    innerWidth: 32,
  });
  drawing.tube(svgPath`M${centerX + 18} ${top + 150}L${centerX + 34} ${top + 208}`, {
    fill: Color.BROWN,
    innerWidth: 32,
  });
  drawing.shape(ellipse(centerX, top + 120, 44, 52), {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: ellipse(centerX + 14, top + 126, 40, 50) }],
  });
  drawing.shape(circle(centerX, headY, 38), {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: circle(centerX + 10, headY + 8, 36) }],
  });
  cuteEye(drawing, { centerX: centerX - 13, centerY: headY - 4, radiusX: 5.5, radiusY: 7.5 });
  cuteEye(drawing, { centerX: centerX + 13, centerY: headY - 4, radiusX: 5.5, radiusY: 7.5 });
  cheek(drawing, { centerX: centerX - 22, centerY: headY + 10, radiusX: 7, radiusY: 4.5 });
  cheek(drawing, { centerX: centerX + 22, centerY: headY + 10, radiusX: 7, radiusY: 4.5 });
  drawing.line(
    svgPath`M${centerX - 11} ${headY + 12}Q${centerX} ${headY + 22} ${centerX + 11} ${headY + 12}`,
    { color: Color.WHITE, colorWidth: 4.5, lineWidth: 3.5 },
  );
  for (const [index, { fill, shade }] of buttons.entries()) {
    const buttonY = top + 96 + index * 24;
    drawing.shape(circle(centerX, buttonY, 8), {
      colorWidth: 4.5,
      fill,
      lineWidth: 4,
      shades: [{ fill: shade, path: circle(centerX + 2.5, buttonY + 2.5, 7) }],
    });
  }
  drawGingerbreadIcing(drawing, centerX, top);
}

function drawGingerbreadIcing(drawing: Drawing, centerX: number, top: number): void {
  const icing = [
    svgPath`M${centerX - 60} ${top + 72}l6 8l6 -8l6 8`,
    svgPath`M${centerX + 50} ${top + 108}l6 8l6 -8l6 8`,
    svgPath`M${centerX - 44} ${top + 196}l6 -8l6 8l6 -8`,
    svgPath`M${centerX + 22} ${top + 196}l6 -8l6 8l6 -8`,
  ];
  for (const path of icing) {
    drawing.line(path, { color: Color.WHITE, colorWidth: 4.5, lineWidth: 3.5 });
  }
  drawing.shape(
    svgPath`M${centerX - 30} ${top + 64}C${centerX - 34} ${top + 52} ${centerX - 14} ${top + 54} ${centerX} ${top + 66}C${centerX + 14} ${top + 54} ${centerX + 34} ${top + 52} ${centerX + 30} ${top + 64}C${centerX + 26} ${top + 76} ${centerX + 8} ${top + 72} ${centerX} ${top + 66}C${centerX - 8} ${top + 72} ${centerX - 26} ${top + 76} ${centerX - 30} ${top + 64}Z`,
    {
      colorWidth: 4.5,
      fill: Color.RED,
      lineWidth: 4,
      shades: [
        {
          fill: Color.RED_SHADE,
          path: svgPath`M${centerX - 34} ${top + 68}L${centerX + 34} ${top + 68}L${centerX + 34} ${top + 80}L${centerX - 34} ${top + 80}Z`,
        },
      ],
    },
  );
  drawing.shape(circle(centerX, top + 65, 6), {
    colorWidth: 4,
    fill: Color.RED_SHADE,
    lineWidth: 3.5,
  });
}

function drawGumdrops(drawing: Drawing): void {
  let index = 0;
  for (const share of gumdropShares) {
    for (const side of [-1, 1] as const) {
      const gumdropX = 366 - 6 * (1 + side) + side * (202 * share);
      const gumdropY = 254 + 250 * share;
      const colors = cycleItem(gumdropColors, index);
      gumdrop(drawing, {
        ...colors,
        centerX: gumdropX - side * 4,
        centerY: gumdropY + 2,
        radius: 15,
      });
      index += 1;
    }
  }
}

function drawRoof(drawing: Drawing): void {
  const roofLeft = polygon([
    [360, 236],
    [372, 262],
    [190, 512],
    [138, 512],
  ]);
  const roofRight = polygon([
    [360, 236],
    [348, 262],
    [530, 512],
    [582, 512],
  ]);
  drawing.shape(roofLeft, {
    fill: HouseColor.ROOF,
    shades: [{ fill: HouseColor.ROOF_SHADE, path: 'M360 236L372 262L210 500L190 512Z' }],
  });
  drawing.shape(roofRight, {
    fill: HouseColor.ROOF,
    shades: [{ fill: HouseColor.ROOF_SHADE, path: 'M360 236L582 512L560 512L360 260Z' }],
  });
  for (const path of ['M136 516L360 230', 'M360 230L584 516'] as const) {
    drawing.tube(path, { fill: Color.WHITE, innerWidth: 16 });
  }
  for (let index = 0; index < 12; index += 1) {
    const dropX = 150 + index * 38;
    const dropY = 514;
    drawing.shape(
      svgPath`M${dropX - 12} ${dropY + 4}C${dropX - 12} ${dropY + 26} ${dropX - 4} ${dropY + 34} ${dropX} ${dropY + 34}C${dropX + 4} ${dropY + 34} ${dropX + 12} ${dropY + 26} ${dropX + 12} ${dropY + 4}Z`,
      {
        colorWidth: 5,
        fill: Color.WHITE,
        lineWidth: 4.5,
        shades: [
          {
            fill: Color.ICING_SHADE,
            path: svgPath`M${dropX + 2} ${dropY}L${dropX + 14} ${dropY}L${dropX + 14} ${dropY + 36}L${dropX + 2} ${dropY + 36}Z`,
          },
        ],
      },
    );
  }
  drawing.shape(cornerBox({ bottom: 520, left: 132, right: 588, top: 498 }, 0.4), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
    shades: [{ fill: Color.ICING_SHADE, path: 'M132 512L588 512L588 522L132 522Z' }],
  });
}

function drawWalls(drawing: Drawing): void {
  const wall = cornerBox({ bottom: 760, left: 196, right: 524, top: 470 }, 0.02);
  drawing.shape(wall, {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: 'M470 460L540 460L540 770L470 770Z' }],
  });
  const gable = polygon([
    [360, 300],
    [510, 470],
    [210, 470],
  ]);
  drawing.shape(gable, {
    fill: Color.BROWN,
    shades: [{ fill: Color.BROWN_SHADE, path: 'M360 300L520 470L400 470Z' }],
  });
  drawing.shape(circle(360, 400, 30), {
    colorWidth: 6,
    fill: Color.GOLD_LIGHT,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD, path: circle(368, 408, 28) }],
  });
  drawing.line('M330 400L390 400M360 370L360 430', {
    color: Color.WHITE,
    colorWidth: 8,
    lineWidth: 4.5,
  });
  drawing.line('M330 400L390 400M360 370L360 430', {
    colorWidth: 0.1,
    lineWidth: 0.1,
    only: Version.COLOR,
  });
  drawing.shape(circle(360, 400, 30), {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 5,
    stroke: Color.OUTLINE,
  });
}

function drawWindows(drawing: Drawing): void {
  for (const { left, right } of windows) {
    drawing.shape(cornerBox({ bottom: 642, left, right, top: 560 }, 0.06), {
      fill: Color.GOLD_LIGHT,
      shades: [
        { fill: Color.GOLD, path: svgPath`M${left} 600L${right} 600L${right} 642L${left} 642Z` },
      ],
    });
    const middleX = (left + right) / 2;
    drawing.line(svgPath`M${middleX} 560L${middleX} 642M${left} 600L${right} 600`, {
      color: Color.WHITE,
      colorWidth: 9,
      lineWidth: 4.5,
    });
    drawing.shape(cornerBox({ bottom: 646, left: left - 6, right: right + 6, top: 556 }, 0.06), {
      colorWidth: 6,
      fill: Color.NONE,
      lineFill: Color.NONE,
      lineWidth: 5,
      stroke: Color.OUTLINE,
    });
    const sill: Point[] = [];
    for (let step = 0; step < 9; step += 1) {
      sill.push([left - 10 + step * 11, 652]);
    }
    drawing.shape(
      `${scallopsAlong(sill, 6, false)}${svgPath`L${right + 10} 664L${left - 10} 664Z`}`,
      { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
    );
  }
}
