import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import {
  circle,
  ellipse,
  ellipsePoints,
  fixed,
  polygon,
  roundedPolygon,
  scallopsAlong,
  star,
} from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { cornerBox } from '#drawing/parts/shapes.ts';
import { sparkleStar } from '#drawing/parts/sky.ts';

enum KitchenColor {
  CHIP = '#5b3417',
  COOKIE = '#e0a95e',
  COOKIE_SHADE = '#c58a40',
  CRUMB = '#f0c070',
  INK = '#7a6a5a',
  NOTE = '#fff6d6',
  WALL = '#cfe3d6',
  WINDOW_SKY = '#3b5b86',
  WINDOW_SKY_SHADE = '#2c476a',
}

const sparkles = [
  { centerX: 220, centerY: 120, size: 14 },
  { centerX: 320, centerY: 90, size: 10 },
  { centerX: 380, centerY: 170, size: 12 },
  { centerX: 260, centerY: 220, size: 9 },
  { centerX: 520, centerY: 250, size: 10 },
] as const;
const curtains = [
  { left: 96, right: 158 },
  { left: 562, right: 624 },
] as const;
const roundCookies = [
  {
    centerX: 190,
    centerY: 700,
    chips: [
      [-14, -10],
      [12, -18],
      [8, 12],
      [-20, 16],
      [22, 6],
    ],
    radius: 46,
  },
  {
    centerX: 360,
    centerY: 706,
    chips: [
      [-12, -12],
      [14, -6],
      [-4, 16],
      [20, 16],
    ],
    radius: 42,
  },
] as const;
const crumbs = [
  [620, 650],
  [660, 700],
  [90, 830],
] as const;

export function drawCookies(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 600L-10 600Z', {
    fill: KitchenColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  drawWindow(drawing);
  drawTable(drawing);
  drawPlate(drawing);
  drawMilk(drawing);
  drawing.shape('M420 820L560 806L572 880L430 896Z', {
    colorWidth: 5,
    fill: KitchenColor.NOTE,
    lineWidth: 4.5,
  });
  drawing.line('M440 834Q470 826 500 832M444 852Q480 844 530 850M448 870Q470 864 500 868', {
    color: KitchenColor.INK,
    colorWidth: 4,
    lineWidth: 3.5,
  });
  const seal = ellipsePoints({ centerX: 548, centerY: 844, count: 6, radiusX: 12, radiusY: 12 });
  drawing.shape(scallopsAlong(seal, 5), { colorWidth: 4, fill: Color.RED, lineWidth: 3.5 });
  for (const [centerX, centerY] of crumbs) {
    const crumb = ellipsePoints({ centerX, centerY, count: 6, radiusX: 10, radiusY: 8 });
    drawing.shape(scallopsAlong(crumb, 4), {
      colorWidth: 4,
      fill: KitchenColor.CRUMB,
      lineWidth: 3.5,
    });
  }
  return drawing;
}

function drawCookieRound(drawing: Drawing, { centerX, centerY, chips, radius }: RoundCookie): void {
  drawing.shape(circle(centerX, centerY, radius), {
    colorWidth: 5,
    fill: KitchenColor.COOKIE,
    lineWidth: 4.5,
    shades: [{ fill: KitchenColor.COOKIE_SHADE, path: circle(centerX + 6, centerY + 6, radius) }],
  });
  for (const [offsetX, offsetY] of chips) {
    drawing.shape(ellipse(centerX + offsetX, centerY + offsetY, 6, 4.5), {
      colorWidth: 3.5,
      fill: KitchenColor.CHIP,
      lineWidth: 3,
    });
  }
}

function drawCookieStar(drawing: Drawing, centerX: number, centerY: number, size: number): void {
  drawing.shape(star(centerX, centerY, size, size * 0.5), {
    colorWidth: 5,
    fill: KitchenColor.COOKIE,
    lineWidth: 4.5,
    shades: [
      { fill: KitchenColor.COOKIE_SHADE, path: star(centerX + 5, centerY + 5, size, size * 0.5) },
    ],
  });
  drawing.line(star(centerX, centerY, size * 0.62, size * 0.3), {
    color: Color.WHITE,
    colorWidth: 4,
    lineWidth: 3.5,
  });
}

function drawCookieTree(drawing: Drawing, centerX: number, centerY: number, size: number): void {
  drawing.shape(
    roundedPolygon(
      [
        [centerX, centerY - size],
        [centerX + size * 0.85, centerY + size * 0.7],
        [centerX - size * 0.85, centerY + size * 0.7],
      ],
      0.15,
    ),
    {
      colorWidth: 5,
      fill: KitchenColor.COOKIE,
      lineWidth: 4.5,
      shades: [
        {
          fill: KitchenColor.COOKIE_SHADE,
          path: polygon([
            [centerX, centerY - size - 6],
            [centerX + size, centerY + size * 0.8],
            [centerX, centerY + size * 0.8],
          ]),
        },
      ],
    },
  );
  drawing.line(
    svgPath`M${centerX - size * 0.45} ${centerY + size * 0.1}L${centerX + size * 0.4} ${centerY - size * 0.05}M${centerX - size * 0.6} ${centerY + size * 0.45}L${centerX + size * 0.6} ${centerY + size * 0.35}`,
    { color: Color.GREEN, colorWidth: 5, lineWidth: 3.5 },
  );
  const sprinkles = [
    { fill: Color.RED, offsetX: -size * 0.1, offsetY: -size * 0.35 },
    { fill: Color.GOLD, offsetX: size * 0.25, offsetY: size * 0.2 },
    { fill: Color.RED, offsetX: -size * 0.3, offsetY: size * 0.25 },
  ];
  for (const { fill, offsetX, offsetY } of sprinkles) {
    drawing.shape(circle(centerX + offsetX, centerY + offsetY, 4.5), {
      colorWidth: 3,
      fill,
      lineWidth: 3,
    });
  }
}

function drawMilk(drawing: Drawing): void {
  drawing.shape('M486 520L606 520L594 790C592 806 500 806 498 790Z', {
    fill: Color.WHITE,
    shades: [{ fill: Color.GRAY_SHADE, path: 'M566 510L620 510L604 810L572 810Z' }],
  });
  drawing.line('M490 560L602 560', { color: Color.GRAY_SHADE, colorWidth: 5, lineWidth: 4.5 });
  drawing.shape(ellipse(546, 520, 60, 14), { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 });
  const straw = 'M556 520L600 420L620 428L578 524Z';
  drawing.shape(straw, { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
  for (const stripeY of [444, 470, 496] as const) {
    drawing.line(
      svgPath`M${fixed(604 - (stripeY - 420) * 0.44)} ${stripeY}L${fixed(618 - (stripeY - 420) * 0.44)} ${stripeY + 6}`,
      { clip: straw, color: Color.RED, colorWidth: 6, lineWidth: 3.5 },
    );
  }
}

function drawPlate(drawing: Drawing): void {
  drawing.shape(ellipse(280, 720, 190, 64), {
    fill: Color.WHITE,
    shades: [{ fill: Color.GRAY_SHADE, path: ellipse(290, 732, 186, 58) }],
  });
  drawing.shape(ellipse(280, 716, 140, 44), {
    colorWidth: 5,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 4,
    stroke: Color.SNOW_EDGE,
  });
  for (const cookie of roundCookies) {
    drawCookieRound(drawing, cookie);
  }
  drawCookieTree(drawing, 278, 660, 54);
  drawCookieStar(drawing, 220, 760, 40);
  drawCookieStar(drawing, 340, 768, 36);
}

function drawTable(drawing: Drawing): void {
  drawing.shape('M-10 590L730 590L730 910L-10 910Z', { fill: Color.RED });
  for (let stripeX = -10; stripeX < 730; stripeX += 60) {
    drawing.paint(
      svgPath`M${stripeX} 590L${stripeX + 30} 590L${stripeX + 30} 910L${stripeX} 910Z`,
      { fill: Color.WHITE, opacity: '0.35' },
    );
  }
  for (let stripeY = 590; stripeY < 910; stripeY += 60) {
    drawing.paint(
      svgPath`M-10 ${stripeY}L730 ${stripeY}L730 ${stripeY + 30}L-10 ${stripeY + 30}Z`,
      { fill: Color.WHITE, opacity: '0.35' },
    );
  }
  for (let lineX = 20; lineX < 730; lineX += 60) {
    drawing.line(svgPath`M${lineX} 590L${lineX} 910`, {
      colorWidth: 0.1,
      lineWidth: 3,
      only: Version.LINE,
    });
  }
  for (let lineY = 620; lineY < 910; lineY += 60) {
    drawing.line(svgPath`M-10 ${lineY}L730 ${lineY}`, {
      colorWidth: 0.1,
      lineWidth: 3,
      only: Version.LINE,
    });
  }
  drawing.line('M-10 590L730 590', { colorWidth: 6, lineWidth: 5 });
}

function drawWindow(drawing: Drawing): void {
  const window = cornerBox({ bottom: 420, left: 150, right: 570, top: 60 }, 0.03);
  drawing.shape(window, {
    fill: KitchenColor.WINDOW_SKY,
    shades: [{ fill: KitchenColor.WINDOW_SKY_SHADE, path: 'M150 340L570 340L570 420L150 420Z' }],
  });
  drawing.shape('M150 360C240 330 320 350 400 362C470 372 520 350 570 344L570 420L150 420Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    stroke: Color.SNOW_EDGE,
  });
  drawing.shape(circle(470, 140, 34), {
    colorWidth: 6,
    fill: Color.GOLD_LIGHT,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD, path: circle(478, 148, 32) }],
  });
  for (const sparkle of sparkles) {
    sparkleStar(drawing, sparkle);
  }
  drawSleigh(drawing, 260);
  drawing.line('M360 60L360 420M150 240L570 240', {
    color: Color.WHITE,
    colorWidth: 14,
    lineWidth: 6,
  });
  drawing.shape(window, {
    colorWidth: 7,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 6,
    stroke: Color.OUTLINE,
  });
  drawing.shape(cornerBox({ bottom: 444, left: 120, right: 600, top: 410 }, 0.3), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: 'M120 432L600 432L600 448L120 448Z' }],
  });
  drawCurtains(drawing);
  drawing.shape(cornerBox({ bottom: 44, left: 70, right: 650, top: 24 }, 0.4), {
    colorWidth: 5,
    fill: Color.BROWN,
    lineWidth: 4.5,
  });
}

function drawCurtains(drawing: Drawing): void {
  for (const { left, right } of curtains) {
    drawing.shape(
      svgPath`M${left} 40L${right} 40C${right - 10} 160 ${right + 6} 300 ${right - 16} 430L${left} 430Z`,
      {
        fill: Color.RED,
        shades: [
          {
            fill: Color.RED_SHADE,
            path: svgPath`M${left + (right - left) * 0.6} 30L${right + 20} 30L${right + 20} 440L${left + (right - left) * 0.6} 440Z`,
          },
        ],
      },
    );
    for (const foldY of [120, 220, 320] as const) {
      drawing.line(
        svgPath`M${left + 14} ${foldY}Q${(left + right) / 2} ${foldY + 18} ${right - 14} ${foldY}`,
        { color: Color.RED_SHADE, colorWidth: 4, lineWidth: 3.5 },
      );
    }
  }
}

function drawSleigh(drawing: Drawing, sleighY: number): void {
  drawing.shape(
    svgPath`M240 ${sleighY}C250 ${sleighY + 18} 290 ${sleighY + 22} 320 ${sleighY + 12}L330 ${sleighY - 6}L262 ${sleighY - 6}Z`,
    { colorWidth: 4.5, fill: Color.RED, lineWidth: 4 },
  );
  drawing.line(
    svgPath`M236 ${sleighY + 24}L330 ${sleighY + 24}Q340 ${sleighY + 24} 340 ${sleighY + 14}`,
    { colorWidth: 4, lineWidth: 3.5 },
  );
  for (const deerX of [360, 392] as const) {
    drawing.shape(ellipse(deerX, sleighY - 2, 14, 8), {
      colorWidth: 4,
      fill: Color.BROWN,
      lineWidth: 3.5,
    });
    drawing.line(
      svgPath`M${deerX - 8} ${sleighY + 4}L${deerX - 12} ${sleighY + 18}M${deerX + 6} ${sleighY + 4}L${deerX + 8} ${sleighY + 18}M${deerX + 12} ${sleighY - 6}L${deerX + 18} ${sleighY - 16}`,
      { colorWidth: 3.5, lineWidth: 3 },
    );
  }
  drawing.line(svgPath`M330 ${sleighY}L350 ${sleighY}M372 ${sleighY}L382 ${sleighY}`, {
    colorWidth: 3,
    lineWidth: 3,
  });
}

type RoundCookie = (typeof roundCookies)[number];
