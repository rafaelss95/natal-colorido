import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { itemAt } from '#drawing/kit/list.ts';
import { bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { candyCane } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { ground, pine } from '#drawing/parts/landscape.ts';
import { palette } from '#drawing/parts/palette.ts';
import { moon, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { decoratedTree } from '#drawing/parts/tree.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const presents = [
  { height: 80, left: 230, paletteIndex: 0, pattern: GiftPattern.DOTS, top: 700, width: 100 },
  { height: 60, left: 330, paletteIndex: 2, pattern: GiftPattern.STARS, top: 720, width: 80 },
  { height: 75, left: 420, paletteIndex: 4, pattern: GiftPattern.HEARTS, top: 705, width: 110 },
] as const;
const snowflakes = [
  [250, 860],
  [520, 880],
  [690, 620],
  [30, 640],
] as const;
const skyPoints = [
  [50, 60],
  [170, 130],
  [560, 60],
  [680, 140],
  [60, 300],
  [660, 330],
  [130, 220],
  [600, 230],
] as const;

export function drawTreeFriends(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 111);
  moon(drawing, { centerX: 600, centerY: 100, radius: 40 });
  pine(drawing, { baseY: 520, centerX: 40, height: 260, width: 120 });
  pine(drawing, { baseY: 520, centerX: 680, height: 280, width: 130 });
  ground(drawing, 560);
  decoratedTree(drawing, {
    baseY: 760,
    centerX: 360,
    hasLights: true,
    height: 620,
    seed: 17,
    width: 420,
  });
  for (const { paletteIndex, ...present } of presents) {
    wrappedGift(drawing, { ...present, ...itemAt(palette, paletteIndex), seed: paletteIndex });
  }
  character(drawing, sprites(SpriteName.RUBI_06), { baseY: 885, centerX: 165, height: 330 });
  character(drawing, sprites(SpriteName.ALGODAO_02), { baseY: 890, centerX: 565, height: 300 });
  candyCane(drawing, { bottom: 880, isFlipped: true, left: 470, top: 760 });
  bunny(drawing, { baseY: 890, centerX: 360, size: 0.4 });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 11, strokeWidth: 4 });
  }
  return drawing;
}
