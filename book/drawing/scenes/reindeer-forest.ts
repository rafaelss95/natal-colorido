import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, fixed } from '#drawing/kit/path.ts';
import { bird, bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { ground, lampPost, pine } from '#drawing/parts/landscape.ts';
import { rectangle } from '#drawing/parts/shapes.ts';
import { moon, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const pines = [
  { baseY: 520, centerX: 110, height: 300, width: 140 },
  { baseY: 470, centerX: 300, height: 220, width: 100 },
  { baseY: 480, centerX: 450, height: 240, width: 110 },
  { baseY: 520, centerX: 640, height: 320, width: 150 },
] as const;
const presents = [
  { centerX: 520, fill: Color.GOLD, shade: Color.GOLD_SHADE, top: 700 },
  { centerX: 660, fill: Color.RED, shade: Color.RED_SHADE, top: 760 },
] as const;
const snowflakes = [
  [230, 880],
  [470, 890],
  [690, 880],
  [40, 880],
] as const;
const skyPoints = [
  [60, 50],
  [160, 120],
  [280, 60],
  [400, 140],
  [500, 60],
  [690, 200],
  [40, 260],
  [240, 220],
  [460, 260],
] as const;

export function drawReindeerForest(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 600, centerY: 100, radius: 52 });
  skySprinkle(drawing, skyPoints, 11);
  for (const tree of pines) {
    const { baseY, centerX, height, width } = tree;
    pine(drawing, tree);
    const crestY = fixed(baseY - height * 0.6);
    drawing.shape(
      `M${fixed(centerX - width * 0.3)} ${crestY}Q${fixed(centerX)} ${fixed(baseY - height * 0.7)} ${fixed(centerX + width * 0.3)} ${crestY}Q${fixed(centerX)} ${fixed(baseY - height * 0.64)} ${fixed(centerX - width * 0.3)} ${crestY}Z`,
      { colorWidth: 4, fill: Color.WHITE, lineWidth: 3.5 },
    );
  }
  ground(drawing, 520);
  lampPost(drawing, { baseY: 700, centerX: 610, height: 200 });
  drawMushroomLog(drawing, 40, 740, 170);
  character(drawing, sprites(SpriteName.RUBI_05), { baseY: 830, centerX: 360, height: 360 });
  bunny(drawing, { baseY: 860, centerX: 130, size: 0.62 });
  bunny(drawing, { baseY: 870, centerX: 560, isFlipped: true, size: 0.5 });
  bird(drawing, {
    centerX: 120,
    centerY: 680,
    fill: Color.BLUE,
    hasCrest: false,
    shade: Color.BLUE_SHADE,
    size: 0.55,
  });
  for (const { centerX, fill, shade, top } of presents) {
    wrappedGift(drawing, {
      fill,
      height: 60,
      left: centerX - 34,
      pattern: GiftPattern.STARS,
      seed: centerX,
      shade,
      top,
      width: 68,
    });
  }
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 11, strokeWidth: 4 });
  }
  return drawing;
}

function drawMushroomLog(drawing: Drawing, left: number, baseY: number, width: number): void {
  drawing.shape(rectangle({ height: 60, left, top: baseY - 60, width }, 0.45), {
    fill: Color.WOOD,
    shades: [
      {
        fill: Color.WOOD_SHADE,
        path: svgPath`M${left} ${baseY - 24}L${left + width} ${baseY - 24}L${left + width} ${baseY}L${left} ${baseY}Z`,
      },
    ],
  });
  drawing.shape(ellipse(left + width - 8, baseY - 30, 22, 30), {
    colorWidth: 6,
    fill: Color.TAN,
    lineWidth: 5,
  });
  drawing.shape(ellipse(left + width - 8, baseY - 30, 11, 16), {
    colorWidth: 4,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 3.5,
  });
  drawing.shape(
    svgPath`M${left + 4} ${baseY - 58}C${left + 20} ${baseY - 80} ${left + width - 20} ${baseY - 80} ${left + width - 4} ${baseY - 58}C${left + width * 0.6} ${baseY - 52} ${left + width * 0.3} ${baseY - 62} ${left + 4} ${baseY - 58}Z`,
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
}
