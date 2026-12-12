import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipsePoints, scallopsAlong, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { bird, bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { ground, house, lampPost, pine } from '#drawing/parts/landscape.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { cloud, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum LaundryColor {
  MINT = '#cfe7c4',
  MINT_SHADE = '#b4d3a6',
}

const mittenStars = [
  [0, 80],
  [30, 130],
  [-14, 140],
] as const;
const mittenCuff = { height: 40, left: -48, top: 0, width: 126 } as const;
const pinPositions = [110, 150, 250, 300, 390, 420, 500, 530, 610, 640] as const;
const pines = [
  { baseY: 820, centerX: 140, height: 160, width: 76 },
  { baseY: 830, centerX: 600, height: 170, width: 80 },
] as const;
const snowflakes = [
  [40, 860],
  [680, 870],
  [560, 760],
] as const;
const skyPoints = [
  [60, 50],
  [200, 60],
  [340, 40],
  [480, 70],
  [640, 40],
  [380, 160],
] as const;

export function drawClothesline(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 151);
  cloud(drawing, { centerX: 180, centerY: 150, width: 140 });
  cloud(drawing, { centerX: 560, centerY: 170, width: 120 });
  for (const postX of [30, 690] as const) {
    const post = { height: 560, left: postX - 12, top: 210, width: 24 };
    drawing.shape(rectangle(post, 0.2), {
      fill: Color.WOOD,
      shades: [{ fill: Color.WOOD_SHADE, path: rightShade(post) }],
    });
  }
  drawing.line('M30 240Q360 330 690 240', { colorWidth: 5, lineWidth: 4.5 });
  drawLaundry(drawing);
  drawYard(drawing, sprites);
  return drawing;
}

function drawLaundry(drawing: Drawing): void {
  drawMitten(drawing, {
    centerX: 120,
    fill: Color.RED,
    hasSnowflake: false,
    isFlipped: false,
    shade: Color.RED_SHADE,
    top: ropeY(120) - 6,
  });
  drawHat(drawing, {
    centerX: 270,
    fill: Color.GREEN,
    shade: Color.GREEN_SHADE,
    top: ropeY(270) - 20,
  });
  drawScarf(drawing, {
    centerX: 400,
    fill: Color.BLUE,
    shade: Color.BLUE_SHADE,
    top: ropeY(400) - 4,
  });
  drawSock(drawing, {
    centerX: 510,
    fill: Color.PURPLE,
    shade: Color.PURPLE_SHADE,
    top: ropeY(510) - 4,
  });
  drawMitten(drawing, {
    centerX: 620,
    fill: Color.RED,
    hasSnowflake: true,
    isFlipped: true,
    shade: Color.RED_SHADE,
    top: ropeY(620) - 6,
  });
  for (const pinX of pinPositions) {
    drawing.shape(
      rectangle({ height: 34, left: pinX - 7, top: ropeY(pinX) - 16, width: 14 }, 0.3),
      { colorWidth: 4.5, fill: Color.WOOD, lineWidth: 4 },
    );
  }
  bird(drawing, {
    centerX: 200,
    centerY: ropeY(200) - 30,
    fill: Color.RED,
    shade: Color.RED_SHADE,
    size: 0.45,
  });
}

function drawHat(drawing: Drawing, { centerX, fill, shade, top }: Garment): void {
  drawing.shape(
    svgPath`M${centerX - 70} ${top + 120}C${centerX - 70} ${top + 20} ${centerX + 70} ${top + 20} ${centerX + 70} ${top + 120}Z`,
    {
      fill,
      shades: [
        {
          fill: shade,
          path: svgPath`M${centerX + 20} ${top}L${centerX + 90} ${top}L${centerX + 90} ${top + 130}L${centerX + 20} ${top + 130}Z`,
        },
      ],
    },
  );
  for (let stripeX = Math.trunc(centerX - 50); stripeX < Math.trunc(centerX + 60); stripeX += 22) {
    drawing.line(svgPath`M${stripeX} ${top + 58}L${stripeX} ${top + 116}`, {
      color: shade,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawing.shape(rectangle({ height: 34, left: centerX - 78, top: top + 110, width: 156 }, 0.4), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  const pompom = ellipsePoints({ centerX, centerY: top + 22, count: 8, radiusX: 28, radiusY: 26 });
  drawing.shape(scallopsAlong(pompom, 9), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
}

function drawMitten(
  drawing: Drawing,
  { centerX, fill, hasSnowflake, isFlipped, shade, top }: MittenOptions,
): void {
  drawing.group({ isFlipped, left: centerX, top }, () => {
    drawing.shape(
      'M-40 30L-40 120C-40 160 -10 180 20 180C50 180 70 160 70 120L70 60C80 50 96 50 98 66C100 90 86 110 70 116L70 30Z',
      { fill, shades: [{ fill: shade, path: 'M30 20L110 20L110 190L30 190Z' }] },
    );
    drawing.shape(rectangle(mittenCuff, 0.4), {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [{ fill: Color.ICING_SHADE, path: rightShade(mittenCuff) }],
    });
    if (hasSnowflake) {
      snowflake(drawing, { centerX: 10, centerY: 110, size: 30, strokeWidth: 5 });
      return;
    }
    for (const [starX, starY] of mittenStars) {
      drawing.shape(star(starX, starY, 12, 5), {
        colorWidth: 4,
        fill: Color.WHITE,
        lineWidth: 3.5,
      });
    }
  });
}

function drawScarf(drawing: Drawing, { centerX, fill, shade, top }: Garment): void {
  drawing.shape(
    svgPath`M${centerX - 40} ${top}L${centerX + 40} ${top}L${centerX + 40} ${top + 230}L${centerX - 40} ${top + 230}Z`,
    {
      fill,
      shades: [
        {
          fill: shade,
          path: svgPath`M${centerX + 14} ${top}L${centerX + 50} ${top}L${centerX + 50} ${top + 240}L${centerX + 14} ${top + 240}Z`,
        },
      ],
    },
  );
  for (let stripeY = Math.trunc(top) + 40; stripeY < Math.trunc(top) + 220; stripeY += 44) {
    drawing.shape(
      svgPath`M${centerX - 40} ${stripeY}L${centerX + 40} ${stripeY}L${centerX + 40} ${stripeY + 16}L${centerX - 40} ${stripeY + 16}Z`,
      { colorWidth: 4.5, fill: Color.WHITE, lineWidth: 4 },
    );
  }
  const fringe: string[] = [];
  for (let step = 0; step < 6; step += 1) {
    fringe.push(
      svgPath`M${centerX - 34 + step * 14} ${top + 230}L${centerX - 34 + step * 14} ${top + 256}`,
    );
  }
  drawing.line(fringe.join(' '), { colorWidth: 5, lineWidth: 4.5 });
}

function drawSock(drawing: Drawing, { centerX, fill, shade, top }: Garment): void {
  drawing.shape(
    svgPath`M${centerX - 34} ${top}L${centerX + 34} ${top}L${centerX + 34} ${top + 130}C${centerX + 34} ${top + 160} ${centerX + 10} ${top + 180} ${centerX - 30} ${top + 180}C${centerX - 70} ${top + 180} ${centerX - 80} ${top + 140} ${centerX - 50} ${top + 130}L${centerX - 34} ${top + 120}Z`,
    {
      fill,
      shades: [
        {
          fill: shade,
          path: svgPath`M${centerX + 10} ${top - 10}L${centerX + 50} ${top - 10}L${centerX + 50} ${top + 190}L${centerX + 10} ${top + 190}Z`,
        },
      ],
    },
  );
  for (const stripeY of [top + 30, top + 70, top + 110]) {
    drawing.line(svgPath`M${centerX - 34} ${stripeY}L${centerX + 34} ${stripeY}`, {
      color: Color.WHITE,
      colorWidth: 10,
      lineWidth: 4,
    });
    drawing.line(svgPath`M${centerX - 34} ${stripeY + 10}L${centerX + 34} ${stripeY + 10}`, {
      colorWidth: 0.1,
      lineWidth: 4,
      only: Version.LINE,
    });
  }
}

function drawYard(drawing: Drawing, sprites: SpriteSource): void {
  drawing.shape('M-10 640C150 600 300 620 420 640C560 610 650 610 730 620L730 760L-10 760Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    stroke: Color.SNOW_EDGE,
  });
  house(drawing, {
    baseY: 680,
    door: Color.RED,
    height: 110,
    left: 420,
    roof: Color.BLUE,
    roofShade: Color.BLUE_SHADE,
    wall: LaundryColor.MINT,
    wallShade: LaundryColor.MINT_SHADE,
    width: 170,
  });
  pine(drawing, { baseY: 680, centerX: 250, height: 170, width: 80 });
  pine(drawing, { baseY: 690, centerX: 330, height: 120, width: 56 });
  lampPost(drawing, { baseY: 700, centerX: 640, height: 150 });
  ground(drawing, 700);
  for (const tree of pines) {
    pine(drawing, tree);
  }
  character(drawing, sprites(SpriteName.ALGODAO_09), { baseY: 890, centerX: 360, height: 205 });
  bunny(drawing, { baseY: 880, centerX: 240, size: 0.45 });
  bunny(drawing, {
    baseY: 880,
    centerX: 480,
    fill: Color.TAN,
    isFlipped: true,
    shade: Color.TAN_SHADE,
    size: 0.42,
  });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
}

function ropeY(ropeX: number): number {
  const share = (ropeX - 30) / 660;
  return (1 - share) ** 2 * 240 + 2 * (1 - share) * share * 330 + share * share * 240;
}

type Garment = { centerX: number; fill: string; shade: string; top: number };

type MittenOptions = Garment & MittenStyle;

type MittenStyle = { hasSnowflake: boolean; isFlipped: boolean };
