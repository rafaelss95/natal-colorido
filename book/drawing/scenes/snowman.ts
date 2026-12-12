import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { character } from '#drawing/parts/character.ts';
import { ground } from '#drawing/parts/landscape.ts';
import { skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const snowflakes = [
  [120, 860],
  [600, 850],
  [300, 880],
] as const;
const skyPoints = [
  [70, 90],
  [190, 60],
  [560, 70],
  [660, 160],
  [50, 330],
  [670, 380],
  [90, 560],
  [640, 600],
] as const;

export function drawSnowman(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 412);
  ground(drawing, 760);
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  character(drawing, sprites(SpriteName.ALGODAO), { baseY: 830, centerX: 360, height: 700 });
  return drawing;
}
