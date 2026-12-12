import type { Point } from '#drawing/kit/path.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { cycleItem, itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, lens, scallopsAlong, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';

enum FireplaceColor {
  BRICK = '#c2563f',
  BRICK_SHADE = '#9c3f2c',
  FIRE_DARK = '#2b2121',
  LOG_END = '#d8a46c',
  PICTURE_SKY = '#bfe3f7',
  WALL = '#f6e2c2',
  WALL_SHADE = '#ead1aa',
  WOOD = '#9a6334',
  WOOD_SHADE = '#774a24',
}

enum CuffPattern {
  DOTS = 'dots',
  STARS = 'stars',
  STRIPES = 'stripes',
}

const flames = [
  {
    baseY: 640,
    centerX: 300,
    fill: Color.ORANGE,
    height: 130,
    shade: Color.ORANGE_SHADE,
    width: 44,
  },
  {
    baseY: 640,
    centerX: 420,
    fill: Color.ORANGE,
    height: 120,
    shade: Color.ORANGE_SHADE,
    width: 42,
  },
  { baseY: 640, centerX: 360, fill: Color.RED, height: 170, shade: Color.RED_SHADE, width: 56 },
  { baseY: 640, centerX: 360, fill: Color.GOLD, height: 110, shade: Color.GOLD_SHADE, width: 34 },
  { baseY: 640, centerX: 300, fill: Color.GOLD_LIGHT, height: 70, shade: Color.GOLD, width: 22 },
  { baseY: 640, centerX: 420, fill: Color.GOLD_LIGHT, height: 64, shade: Color.GOLD, width: 20 },
] as const;
const garlandBerries = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
  { fill: Color.BLUE, shade: Color.BLUE_SHADE },
] as const;
const stockings = [
  { fill: Color.RED, left: 210, pattern: CuffPattern.STARS, shade: Color.RED_SHADE },
  { fill: Color.GREEN, left: 360, pattern: CuffPattern.STRIPES, shade: Color.GREEN_SHADE },
  { fill: Color.BLUE, left: 510, pattern: CuffPattern.DOTS, shade: Color.BLUE_SHADE },
] as const;
const stockingStars = [
  [-10, 70],
  [16, 104],
  [-14, 140],
] as const;
const stockingDots = [
  [-14, 66],
  [14, 84],
  [-10, 112],
  [16, 136],
  [-18, 150],
] as const;
const presents = [
  { fill: Color.RED, left: 40, shade: Color.RED_SHADE, top: 700 },
  { fill: Color.GREEN, left: 560, shade: Color.GREEN_SHADE, top: 710 },
] as const;

export function drawFireplace(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 700L-10 700Z', {
    fill: FireplaceColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let lineY = 60; lineY <= 620; lineY += 80) {
    drawing.line(svgPath`M-10 ${lineY}L730 ${lineY}`, {
      color: FireplaceColor.WALL_SHADE,
      colorWidth: 3,
      lineWidth: 0.1,
      only: Version.COLOR,
    });
  }
  drawPicture(drawing);
  drawing.shape('M-10 700L730 700L730 910L-10 910Z', {
    fill: FireplaceColor.WOOD,
    shades: [{ fill: FireplaceColor.WOOD_SHADE, path: 'M-10 800L730 800L730 910L-10 910Z' }],
  });
  for (const boardX of [60, 180, 300, 420, 540, 660] as const) {
    drawing.line(svgPath`M${boardX} 700L${boardX - 20} 910`, {
      color: FireplaceColor.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawChimneyBreast(drawing);
  drawHearth(drawing);
  drawMantel(drawing);
  drawMantelDecorations(drawing);
  for (const stocking of stockings) {
    drawStocking(drawing, stocking);
  }
  drawRugAndPresents(drawing);
  return drawing;
}

function drawRugAndPresents(drawing: Drawing): void {
  drawing.shape(ellipse(360, 820, 250, 56), {
    fill: Color.BLUE,
    shades: [{ fill: Color.BLUE_SHADE, path: ellipse(380, 832, 240, 48) }],
  });
  drawing.shape(ellipse(360, 820, 200, 40), {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineStroke: Color.OUTLINE,
    lineWidth: 4,
    stroke: Color.WHITE,
  });
  drawCat(drawing, 400, 800);
  for (const { fill, left, shade, top } of presents) {
    gift(drawing, { fill, height: 70, left, shade, top, width: 80 });
  }
}

function drawCat(drawing: Drawing, centerX: number, centerY: number): void {
  drawing.tube(
    svgPath`M${centerX + 64} ${centerY + 24}C${centerX + 110} ${centerY + 20} ${centerX + 110} ${centerY - 20} ${centerX + 86} ${centerY - 30}`,
    { fill: Color.ORANGE, innerWidth: 18 },
  );
  drawing.shape(
    svgPath`M${centerX - 70} ${centerY + 30}C${centerX - 80} ${centerY - 20} ${centerX - 30} ${centerY - 40} ${centerX + 10} ${centerY - 34}C${centerX + 60} ${centerY - 30} ${centerX + 80} ${centerY} ${centerX + 70} ${centerY + 30}Z`,
    {
      fill: Color.ORANGE,
      shades: [
        {
          fill: Color.ORANGE_SHADE,
          path: svgPath`M${centerX - 80} ${centerY + 10}L${centerX + 90} ${centerY + 10}L${centerX + 90} ${centerY + 40}L${centerX - 80} ${centerY + 40}Z`,
        },
      ],
    },
  );
  for (const offset of [-30, -6, 18] as const) {
    drawing.line(
      svgPath`M${centerX + offset} ${centerY - 30}Q${centerX + offset + 6} ${centerY - 16} ${centerX + offset} ${centerY - 4}`,
      { color: Color.ORANGE_SHADE, colorWidth: 5, lineWidth: 4 },
    );
  }
  drawCatHead(drawing, centerX, centerY);
  for (let index = 0; index < 3; index += 1) {
    const letterX = centerX - 120 + index * 18;
    const size = 8 + index * 3;
    const letterY = centerY - 70 - index * 16;
    drawing.line(
      svgPath`M${letterX} ${letterY}L${letterX + size} ${letterY}L${letterX} ${letterY + size}L${letterX + size} ${letterY + size}`,
      { color: Color.BLUE_LIGHT, colorWidth: 4, lineWidth: 3.5 },
    );
  }
}

function drawCatHead(drawing: Drawing, centerX: number, centerY: number): void {
  drawing.shape(
    svgPath`M${centerX - 92} ${centerY - 20}L${centerX - 96} ${centerY - 52}L${centerX - 72} ${centerY - 30}Z`,
    { colorWidth: 5, fill: Color.ORANGE, lineWidth: 4.5 },
  );
  drawing.shape(
    svgPath`M${centerX - 50} ${centerY - 28}L${centerX - 34} ${centerY - 54}L${centerX - 34} ${centerY - 18}Z`,
    { colorWidth: 5, fill: Color.ORANGE, lineWidth: 4.5 },
  );
  drawing.shape(circle(centerX - 66, centerY + 2, 34), {
    fill: Color.ORANGE,
    shades: [{ fill: Color.ORANGE_SHADE, path: circle(centerX - 58, centerY + 10, 32) }],
  });
  drawing.line(
    svgPath`M${centerX - 84} ${centerY}Q${centerX - 78} ${centerY + 6} ${centerX - 72} ${centerY}M${centerX - 60} ${centerY}Q${centerX - 54} ${centerY + 6} ${centerX - 48} ${centerY}`,
    { colorWidth: 4.5, lineWidth: 4 },
  );
  drawing.shape(
    svgPath`M${centerX - 70} ${centerY + 12}L${centerX - 62} ${centerY + 12}L${centerX - 66} ${centerY + 17}Z`,
    { colorWidth: 3.5, fill: Color.PINK, lineWidth: 3 },
  );
  drawing.line(
    svgPath`M${centerX - 92} ${centerY + 14}L${centerX - 112} ${centerY + 10}M${centerX - 92} ${centerY + 20}L${centerX - 112} ${centerY + 24}M${centerX - 40} ${centerY + 14}L${centerX - 20} ${centerY + 10}M${centerX - 40} ${centerY + 20}L${centerX - 20} ${centerY + 24}`,
    { colorWidth: 3, lineWidth: 3 },
  );
}

function drawChimneyBreast(drawing: Drawing): void {
  drawing.shape(cornerBox({ bottom: 720, left: 130, right: 590, top: 330 }, 0.02), {
    fill: FireplaceColor.BRICK,
    shades: [{ fill: FireplaceColor.BRICK_SHADE, path: 'M540 320L600 320L600 730L540 730Z' }],
  });
  for (let row = 0; row * 32 + 350 < 720; row += 1) {
    const rowY = 350 + row * 32;
    drawing.line(svgPath`M130 ${rowY}L590 ${rowY}`, {
      color: FireplaceColor.BRICK_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
    const offset = row % 2 === 0 ? 0 : 36;
    for (let jointX = 130 + offset; jointX < 590; jointX += 72) {
      drawing.line(svgPath`M${jointX} ${rowY}L${jointX} ${rowY + 32}`, {
        color: FireplaceColor.BRICK_SHADE,
        colorWidth: 4,
        lineWidth: 3.5,
      });
    }
  }
}

function drawFlame(drawing: Drawing, options: FlameOptions): void {
  const { baseY, centerX, height, width } = options;
  drawing.shape(
    svgPath`M${centerX - width} ${baseY}C${centerX - width} ${baseY - height * 0.5} ${centerX - width * 0.2} ${baseY - height * 0.6} ${centerX} ${baseY - height}C${centerX + width * 0.3} ${baseY - height * 0.6} ${centerX + width} ${baseY - height * 0.5} ${centerX + width} ${baseY}Z`,
    {
      colorWidth: 5,
      fill: options.fill,
      lineWidth: 4.5,
      shades: [
        {
          fill: options.shade,
          path: svgPath`M${centerX + width * 0.2} ${baseY - height}L${centerX + width + 4} ${baseY - height}L${centerX + width + 4} ${baseY + 4}L${centerX + width * 0.2} ${baseY + 4}Z`,
        },
      ],
    },
  );
}

function drawHearth(drawing: Drawing): void {
  drawing.shape('M222 720L222 520A138 120 0 0 1 498 520L498 720Z', {
    fill: FireplaceColor.FIRE_DARK,
    lineFill: Color.WHITE,
  });
  drawing.shape(cornerBox({ bottom: 690, left: 232, right: 488, top: 660 }, 0.4), {
    colorWidth: 5,
    fill: FireplaceColor.WOOD,
    lineWidth: 4.5,
    shades: [{ fill: FireplaceColor.WOOD_SHADE, path: 'M232 680L488 680L488 694L232 694Z' }],
  });
  drawing.shape(cornerBox({ bottom: 664, left: 260, right: 460, top: 636 }, 0.4), {
    colorWidth: 5,
    fill: FireplaceColor.WOOD,
    lineWidth: 4.5,
    shades: [{ fill: FireplaceColor.WOOD_SHADE, path: 'M260 654L460 654L460 668L260 668Z' }],
  });
  for (const logX of [260, 460] as const) {
    drawing.shape(ellipse(logX, 650, 10, 14), {
      colorWidth: 4.5,
      fill: FireplaceColor.LOG_END,
      lineWidth: 4,
    });
  }
  for (const flame of flames) {
    drawFlame(drawing, flame);
  }
}

function drawMantel(drawing: Drawing): void {
  drawing.shape(cornerBox({ bottom: 344, left: 100, right: 620, top: 300 }, 0.12), {
    fill: FireplaceColor.WOOD,
    shades: [{ fill: FireplaceColor.WOOD_SHADE, path: 'M100 330L620 330L620 350L100 350Z' }],
  });
  const garlandPoints: Point[] = [];
  for (let index = 0; index < 20; index += 1) {
    garlandPoints.push([110 + index * 26, 344 + 18 * Math.sin((index * Math.PI) / 5) ** 2]);
  }
  drawing.line(scallopsAlong(garlandPoints, 14, false), {
    color: Color.GREEN,
    colorWidth: 22,
    lineWidth: 0.1,
    only: Version.COLOR,
  });
  for (const [index, [leafX, leafY]] of garlandPoints.entries()) {
    if (index % 2 !== 0) {
      continue;
    }
    drawing.shape(
      lens({ angle: 70, centerX: leafX, centerY: leafY + 6, length: 30, width: 9 }).path,
      { colorWidth: 4.5, fill: Color.GREEN, lineWidth: 4 },
    );
  }
  for (let pointIndex = 1; pointIndex < garlandPoints.length; pointIndex += 3) {
    const [berryX, berryY] = itemAt(garlandPoints, pointIndex);
    const colors = cycleItem(garlandBerries, (pointIndex - 1) / 3);
    drawing.shape(circle(berryX, berryY + 14, 10), {
      colorWidth: 4.5,
      fill: colors.fill,
      lineWidth: 4,
      shades: [{ fill: colors.shade, path: circle(berryX + 3, berryY + 17, 9) }],
    });
  }
}

function drawMantelDecorations(drawing: Drawing): void {
  for (const candleX of [150, 570] as const) {
    drawing.shape(
      cornerBox({ bottom: 300, left: candleX - 14, right: candleX + 14, top: 220 }, 0.1),
      {
        colorWidth: 5,
        fill: Color.WHITE,
        lineWidth: 4.5,
        shades: [
          {
            fill: Color.ICING_SHADE,
            path: svgPath`M${candleX + 4} 216L${candleX + 18} 216L${candleX + 18} 304L${candleX + 4} 304Z`,
          },
        ],
      },
    );
    drawFlame(drawing, {
      baseY: 214,
      centerX: candleX,
      fill: Color.GOLD,
      height: 34,
      shade: Color.ORANGE,
      width: 9,
    });
    drawing.shape(ellipse(candleX, 300, 26, 8), { colorWidth: 5, fill: Color.RED, lineWidth: 4.5 });
  }
  drawing.shape(circle(470, 260, 36), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: circle(476, 266, 34) }],
  });
  drawing.shape(circle(470, 260, 26), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
  drawing.line('M470 260L470 242M470 260L482 268', { colorWidth: 5, lineWidth: 4.5 });
  drawing.shape(cornerBox({ bottom: 300, left: 440, right: 500, top: 292 }, 0.4), {
    colorWidth: 4.5,
    fill: Color.GOLD_SHADE,
    lineWidth: 4,
  });
  drawing.shape(star(250, 268, 30, 13), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
    shades: [{ fill: Color.GOLD_SHADE, path: star(256, 274, 30, 13) }],
  });
  drawing.shape(cornerBox({ bottom: 300, left: 242, right: 258, top: 290 }, 0.2), {
    colorWidth: 4.5,
    fill: Color.BROWN,
    lineWidth: 4,
  });
}

function drawPicture(drawing: Drawing): void {
  drawing.shape(cornerBox({ bottom: 170, left: 280, right: 440, top: 40 }, 0.04), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: 'M420 30L450 30L450 180L420 180Z' }],
  });
  drawing.shape(cornerBox({ bottom: 154, left: 296, right: 424, top: 56 }, 0.03), {
    colorWidth: 5,
    fill: FireplaceColor.PICTURE_SKY,
    lineWidth: 4.5,
    shades: [{ fill: Color.WHITE, path: 'M296 120L424 120L424 154L296 154Z' }],
  });
  drawing.shape('M300 150L340 104L372 134L392 116L420 150Z', {
    colorWidth: 4.5,
    fill: Color.GREEN,
    lineWidth: 4,
  });
  drawing.shape(circle(396, 80, 12), { colorWidth: 4.5, fill: Color.GOLD_LIGHT, lineWidth: 4 });
}

function drawStocking(drawing: Drawing, options: StockingOptions): void {
  const { fill, left, shade } = options;
  const top = 372;
  const sock = svgPath`M${left - 34} ${top + 30}L${left - 34} ${top + 130}Q${left - 34} ${top + 150} ${left - 50} ${top + 160}Q${left - 74} ${top + 172} ${left - 68} ${top + 194}Q${left - 60} ${top + 214} ${left - 32} ${top + 208}L${left + 20} ${top + 192}Q${left + 40} ${top + 184} ${left + 38} ${top + 160}L${left + 36} ${top + 30}Z`;
  drawing.shape(sock, {
    fill,
    shades: [
      {
        fill: shade,
        path: svgPath`M${left + 10} ${top + 20}L${left + 50} ${top + 20}L${left + 50} ${top + 220}L${left + 10} ${top + 220}Z`,
      },
    ],
  });
  drawing.shape(
    svgPath`M${left - 68} ${top + 194}Q${left - 54} ${top + 178} ${left - 40} ${top + 196}Q${left - 38} ${top + 206} ${left - 40} ${top + 210}Q${left - 60} ${top + 212} ${left - 68} ${top + 194}Z`,
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
  drawing.shape(cornerBox({ bottom: top + 36, left: left - 42, right: left + 44, top }, 0.25), {
    fill: Color.WHITE,
    shades: [
      {
        fill: Color.ICING_SHADE,
        path: svgPath`M${left - 42} ${top + 26}L${left + 44} ${top + 26}L${left + 44} ${top + 40}L${left - 42} ${top + 40}Z`,
      },
    ],
  });
  drawStockingPattern(drawing, { ...options, sock, top });
  drawing.line(svgPath`M${left + 30} ${top - 4}L${left + 30} ${top - 24}`, {
    colorWidth: 5,
    lineWidth: 4.5,
  });
}

function drawStockingPattern(drawing: Drawing, options: StockingPatternOptions): void {
  const { left, sock, top } = options;
  switch (options.pattern) {
    case CuffPattern.DOTS: {
      for (const [offsetX, offsetY] of stockingDots) {
        drawing.shape(circle(left + offsetX, top + offsetY, 6), {
          colorWidth: 4,
          fill: Color.WHITE,
          lineWidth: 3.5,
        });
      }
      return;
    }
    case CuffPattern.STARS: {
      for (const [offsetX, offsetY] of stockingStars) {
        drawing.shape(star(left + offsetX, top + offsetY, 12, 5.4), {
          colorWidth: 4.5,
          fill: Color.GOLD,
          lineWidth: 4,
        });
      }
      return;
    }
    case CuffPattern.STRIPES: {
      for (let stripeY = top + 60; stripeY < top + 150; stripeY += 26) {
        drawing.line(svgPath`M${left - 34} ${stripeY}L${left + 36} ${stripeY - 8}`, {
          clip: sock,
          color: Color.WHITE,
          colorWidth: 7,
          lineWidth: 4,
        });
      }
    }
  }
}

type FlameOptions = {
  baseY: number;
  centerX: number;
  fill: string;
  height: number;
  shade: string;
  width: number;
};

type StockingOptions = { fill: string; left: number; pattern: CuffPattern; shade: string };

type StockingPatternOptions = StockingOptions & StockingPlacement;

type StockingPlacement = { sock: string; top: number };
