import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { circle, fixed, star } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { candyCane, wreath } from '#drawing/parts/decorations';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament';
import { kitten } from '#drawing/parts/pets';
import { backdrop, floor } from '#drawing/parts/room';
import { box, rectangle, rightShade } from '#drawing/parts/shapes';
import { twinkles } from '#drawing/parts/sky';
import { windowNight } from '#drawing/parts/toys';

enum KittenColor {
  WALL = '#e3effa',
  WALL_SHADE = '#cfe2f4',
}

const hangingOrnaments = [
  { centerX: 120, fill: Color.RED, pattern: OrnamentPattern.DOTS, shade: Color.RED_SHADE },
  { centerX: 250, fill: Color.GOLD, pattern: OrnamentPattern.STAR, shade: Color.GOLD_SHADE },
  { centerX: 470, fill: Color.BLUE, pattern: OrnamentPattern.STAR, shade: Color.BLUE_SHADE },
  { centerX: 600, fill: Color.PURPLE, pattern: OrnamentPattern.DOTS, shade: Color.PURPLE_SHADE },
] as const;
const sparkles = [
  [250, 250],
  [480, 300],
  [40, 520],
  [690, 560],
  [260, 400],
] as const;
const giftBox = { height: 280, left: 170, top: 560, width: 380 } as const;

export function drawKittenGift(): Drawing {
  const drawing = new Drawing(720, 900);
  drawWall(drawing);
  drawFloor(drawing);
  return drawing;
}

function drawWall(drawing: Drawing): void {
  backdrop(drawing, 700, KittenColor.WALL);
  for (let patternY = 40; patternY < 700; patternY += 90) {
    for (let patternX = 40; patternX < 730; patternX += 90) {
      const centerX = patternX + (Math.floor(patternY / 90) % 2 === 1 ? 45 : 0);
      drawing.paint(circle(centerX, patternY, 6), { fill: KittenColor.WALL_SHADE });
    }
  }
  drawing.tube('M-10 60Q180 140 360 70Q540 140 730 60', { fill: Color.GREEN, innerWidth: 22 });
  for (const { centerX, fill, pattern, shade } of hangingOrnaments) {
    const hookY = 60 + 60 * Math.sin((centerX / 720) * Math.PI * 2) ** 2 + 40;
    drawing.line(svgPath`M${centerX} ${fixed(hookY - 30)}L${centerX} ${fixed(hookY + 20)}`, {
      colorWidth: 4,
      lineWidth: 3.5,
    });
    ornament(drawing, { centerX, centerY: hookY + 70, fill, pattern, radius: 30, shade });
  }
  wreath(drawing, { centerX: 95, centerY: 330, radius: 70 });
  windowNight(drawing, { height: 170, left: 560, top: 230, width: 130 });
  twinkles(drawing, sparkles, 14);
}

function drawFloor(drawing: Drawing): void {
  floor(drawing, { fill: Color.WOOD, shade: Color.WOOD_SHADE, shadeTop: 800, top: 700 });
  for (let boardX = 0; boardX < 730; boardX += 80) {
    drawing.line(svgPath`M${boardX} 700L${boardX - 30} 910`, {
      color: Color.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawGiftBox(drawing);
  drawYarn(drawing, {
    centerX: 600,
    centerY: 830,
    fill: Color.BLUE,
    radius: 42,
    shade: Color.BLUE_SHADE,
  });
  drawYarn(drawing, {
    centerX: 80,
    centerY: 840,
    fill: Color.PINK,
    radius: 36,
    shade: Color.PINK_SHADE,
  });
  candyCane(drawing, { bottom: 790, isFlipped: true, left: 640, top: 700 });
}

function drawGiftBox(drawing: Drawing): void {
  const { height, left, top, width } = giftBox;
  drawing.shape(
    svgPath`M${left - 20} ${top - 30}L${left + 60} ${top - 140}L${left + 140} ${top - 120}L${left + 40} ${top - 10}Z`,
    { colorWidth: 6, fill: Color.RED, lineWidth: 5 },
  );
  kitten(drawing, { baseY: top + 40, centerX: 360, size: 1 });
  box(drawing, { ...giftBox, amount: 0.03, fill: Color.RED, shade: Color.RED_SHADE });
  const ribbon = { height, left: left + width / 2 - 30, top, width: 60 };
  drawing.shape(rectangle(ribbon, 0.02), {
    colorWidth: 6,
    fill: Color.GOLD,
    lineWidth: 5,
    shades: [{ fill: Color.GOLD_SHADE, path: rightShade(ribbon, 0.4) }],
  });
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const starX = left + 40 + column * 100 + (column < 2 ? 0 : 30);
      const starY = top + 60 + row * 80;
      drawing.shape(star(starX, starY, 16, 7), {
        colorWidth: 4,
        fill: Color.WHITE,
        lineWidth: 3.5,
      });
    }
  }
  drawing.group({ left: 410, rotation: -15, scale: 0.7, top: 500 }, () => {
    drawing.shape('M0 0C40 -60 100 -50 90 10C80 50 30 30 0 0Z', {
      fill: Color.GOLD,
      shades: [{ fill: Color.GOLD_SHADE, path: 'M0 0L100 0L100 60L0 60Z' }],
    });
  });
}

function drawYarn(drawing: Drawing, options: YarnOptions): void {
  const { centerX, centerY, fill, radius, shade } = options;
  const body = circle(centerX, centerY, radius);
  drawing.shape(body, {
    fill,
    shades: [{ fill: shade, path: circle(centerX + radius * 0.2, centerY + radius * 0.2, radius) }],
  });
  for (const offset of [-0.5, 0, 0.5] as const) {
    drawing.line(
      `M${fixed(centerX - radius)} ${fixed(centerY + offset * radius)}Q${fixed(centerX)} ${fixed(centerY + offset * radius - radius * 0.6)} ${fixed(centerX + radius)} ${fixed(centerY + offset * radius)}`,
      { clip: body, color: shade, colorWidth: 4, lineWidth: 3.5 },
    );
  }
  drawing.tube(
    `M${fixed(centerX + radius * 0.7)} ${fixed(centerY + radius * 0.7)}C${fixed(centerX + radius * 1.5)} ${fixed(centerY + radius * 1.6)} ${fixed(centerX + radius * 2.5)} ${fixed(centerY + radius * 0.6)} ${fixed(centerX + radius * 3.2)} ${fixed(centerY + radius * 1.4)}`,
    { fill, innerWidth: 6 },
  );
}

type YarnOptions = {
  centerX: number;
  centerY: number;
  fill: string;
  radius: number;
  shade: string;
};
