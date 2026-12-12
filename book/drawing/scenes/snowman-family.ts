import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, fixed } from '#drawing/kit/path.ts';
import { bird } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { fence, pine } from '#drawing/parts/landscape.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { cloud, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { snowman } from '#drawing/parts/snowman.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const pines = [
  { baseY: 540, centerX: 70, height: 230, width: 100 },
  { baseY: 520, centerX: 650, height: 250, width: 110 },
  { baseY: 520, centerX: 560, height: 150, width: 70 },
] as const;
const drifts = [
  { centerX: 90, centerY: 820, radius: 34 },
  { centerX: 120, centerY: 860, radius: 22 },
  { centerX: 640, centerY: 760, radius: 20 },
] as const;
const snowflakes = [
  [60, 760],
  [330, 880],
  [690, 860],
] as const;
const skyPoints = [
  [60, 60],
  [180, 120],
  [320, 50],
  [460, 110],
  [600, 60],
  [680, 180],
  [40, 220],
  [300, 200],
  [520, 230],
] as const;

export function drawSnowmanFamily(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 7);
  cloud(drawing, { centerX: 170, centerY: 260, width: 150 });
  cloud(drawing, { centerX: 560, centerY: 150, width: 130 });
  drawing.shape('M-10 520C120 470 260 480 380 520C480 490 600 470 730 500L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: 'M-10 700L730 700L730 910L-10 910Z' }],
    stroke: Color.SNOW_EDGE,
  });
  for (const tree of pines) {
    pine(drawing, tree);
  }
  fence(drawing, { baseY: 600, height: 80, left: 20, right: 700 });
  drawBirdhouse(drawing, 600, 640, 120);
  bird(drawing, { centerX: 568, centerY: 470, fill: Color.RED, shade: Color.RED_SHADE, size: 0.5 });
  character(drawing, sprites(SpriteName.ALGODAO_01), { baseY: 820, centerX: 250, height: 480 });
  snowman(drawing, {
    baseY: 830,
    centerX: 470,
    isWaving: false,
    scarf: Color.RED,
    scarfShade: Color.RED_SHADE,
    size: 0.62,
  });
  drawSled(drawing, 540, 870, 130);
  for (const { centerX, centerY, radius } of drifts) {
    drawing.shape(ellipse(centerX, centerY, radius, radius * 0.55), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
      shades: [
        { fill: Color.SNOW_SHADE, path: ellipse(centerX + 6, centerY + 4, radius, radius * 0.5) },
      ],
    });
  }
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawBirdhouse(drawing: Drawing, centerX: number, baseY: number, height: number): void {
  const post = { height, left: centerX - 8, top: baseY - height, width: 16 };
  drawing.shape(rectangle(post, 0.2), {
    colorWidth: 5,
    fill: Color.WOOD,
    lineWidth: 4.5,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(post, 0.4) }],
  });
  const top = baseY - height;
  const house = { height: 90, left: centerX - 40, top: top - 90, width: 80 };
  drawing.shape(rectangle(house, 0.06), {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(house) }],
  });
  drawing.shape(
    svgPath`M${centerX - 56} ${top - 84}L${centerX} ${top - 130}L${centerX + 56} ${top - 84}Z`,
    {
      fill: Color.GREEN,
      shades: [
        {
          fill: Color.GREEN_SHADE,
          path: svgPath`M${centerX} ${top - 140}L${centerX + 70} ${top - 140}L${centerX + 70} ${top - 80}L${centerX} ${top - 80}Z`,
        },
      ],
    },
  );
  drawing.shape(
    svgPath`M${centerX - 60} ${top - 82}L${centerX} ${top - 132}L${centerX + 60} ${top - 82}C${centerX + 40} ${top - 92} ${centerX + 20} ${top - 110} ${centerX} ${top - 118}C${centerX - 20} ${top - 108} ${centerX - 40} ${top - 94} ${centerX - 60} ${top - 82}Z`,
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
  drawing.shape(circle(centerX, top - 54, 16), { colorWidth: 5, fill: Color.DARK, lineWidth: 4.5 });
  drawing.shape(rectangle({ height: 10, left: centerX - 26, top: top - 24, width: 52 }, 0.4), {
    colorWidth: 4.5,
    fill: Color.WOOD,
    lineWidth: 4,
  });
}

function drawSled(drawing: Drawing, left: number, baseY: number, width: number): void {
  const seat = { height: 30, left, top: baseY - 60, width };
  drawing.shape(rectangle(seat, 0.3), {
    colorWidth: 6,
    fill: Color.RED,
    lineWidth: 5,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(seat) }],
  });
  for (let step = 1; step < 5; step += 1) {
    const slatX = fixed(left + (width * step) / 5);
    drawing.line(svgPath`M${slatX} ${baseY - 58}L${slatX} ${baseY - 32}`, {
      color: Color.RED_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  drawing.tube(
    svgPath`M${left + 10} ${baseY - 30}L${left + 10} ${baseY - 10}M${left + width - 10} ${baseY - 30}L${left + width - 10} ${baseY - 10}`,
    { fill: Color.GRAY, innerWidth: 6 },
  );
  drawing.tube(
    svgPath`M${left - 10} ${baseY - 6}L${left + width} ${baseY - 6}C${left + width + 30} ${baseY - 6} ${left + width + 30} ${baseY - 40} ${left + width + 10} ${baseY - 46}`,
    { fill: Color.GRAY, innerWidth: 8 },
  );
}
