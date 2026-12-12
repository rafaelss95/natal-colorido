import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { circle, ellipse, lens } from '#drawing/kit/path.ts';
import { bird, bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { cloud, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const pines = [
  { baseY: 520, centerX: 70, height: 300, width: 140 },
  { baseY: 480, centerX: 190, height: 200, width: 90 },
  { baseY: 480, centerX: 560, height: 220, width: 100 },
  { baseY: 520, centerX: 670, height: 300, width: 140 },
] as const;
const snowballs = [
  { centerX: 270, centerY: 700, radius: 26 },
  { centerX: 300, centerY: 710, radius: 20 },
  { centerX: 284, centerY: 680, radius: 18 },
] as const;
const drifts = [
  { centerX: 600, centerY: 850, radius: 22 },
  { centerX: 640, centerY: 862, radius: 18 },
  { centerX: 560, centerY: 870, radius: 16 },
] as const;
const carrotLeaves = [-8, 0, 8] as const;
const snowflakes = [
  [40, 640],
  [690, 660],
  [300, 880],
  [460, 860],
] as const;
const skyPoints = [
  [60, 60],
  [200, 40],
  [330, 100],
  [470, 50],
  [620, 80],
  [100, 200],
  [680, 210],
  [400, 220],
] as const;

export function drawBunnySnowman(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 91);
  cloud(drawing, { centerX: 220, centerY: 160, width: 150 });
  cloud(drawing, { centerX: 560, centerY: 230, width: 120 });
  for (const tree of pines) {
    pine(drawing, tree);
  }
  ground(drawing, 500);
  character(drawing, sprites(SpriteName.ALGODAO_08), { baseY: 800, centerX: 380, height: 400 });
  bunny(drawing, { baseY: 820, centerX: 170, size: 0.75 });
  bunny(drawing, {
    baseY: 830,
    centerX: 590,
    fill: Color.TAN,
    isFlipped: true,
    shade: Color.TAN_SHADE,
    size: 0.7,
  });
  drawSnowballs(drawing, snowballs);
  drawCarrot(drawing, 500, 850, -20);
  drawCarrot(drawing, 60, 860, 10);
  drawing.shape(ellipse(620, 900, 70, 30), {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    stroke: Color.SNOW_EDGE,
  });
  drawSnowballs(drawing, drifts);
  bird(drawing, {
    centerX: 300,
    centerY: 520,
    fill: Color.RED,
    shade: Color.RED_SHADE,
    size: 0.45,
  });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawCarrot(drawing: Drawing, left: number, top: number, angle: number): void {
  drawing.group({ left, rotation: angle, top }, () => {
    drawing.shape('M0 -10L60 0L0 10Z', {
      colorWidth: 5,
      fill: Color.ORANGE,
      lineWidth: 4.5,
      shades: [{ fill: Color.ORANGE_SHADE, path: 'M0 0L70 0L70 14L0 14Z' }],
    });
    for (const offset of carrotLeaves) {
      const leaf = lens({
        angle: 180 + offset * 3,
        centerX: -14,
        centerY: offset,
        length: 26,
        width: 5,
      });
      drawing.shape(leaf.path, { colorWidth: 4, fill: Color.GREEN, lineWidth: 3.5 });
    }
  });
}

function drawSnowballs(drawing: Drawing, balls: ReadonlyArray<SnowBall>): void {
  for (const { centerX, centerY, radius } of balls) {
    drawing.shape(circle(centerX, centerY, radius), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
      shades: [{ fill: Color.SNOW_SHADE, path: circle(centerX + 4, centerY + 4, radius) }],
    });
  }
}

type SnowBall = { centerX: number; centerY: number; radius: number };
