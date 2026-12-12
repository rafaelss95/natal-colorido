import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { character } from '#drawing/parts/character.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { holly } from '#drawing/parts/holly.ts';
import { santaHat } from '#drawing/parts/santa-hat.ts';
import { rectangle } from '#drawing/parts/shapes.ts';
import { sparkleStar } from '#drawing/parts/sky.ts';
import {
  bonusFrame,
  BONUS_PAGE_HEIGHT_IN_PIXELS,
  BONUS_PAGE_WIDTH_IN_PIXELS,
  ribbonBanner,
} from '#drawing/scenes/bonus-frame.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const hollies = [
  [90, 430],
  [630, 430],
  [90, 560],
  [630, 560],
] as const;
const presents = [
  { fill: Color.GREEN, height: 60, left: 240, shade: Color.GREEN_SHADE, top: 900, width: 70 },
  { fill: Color.BLUE, height: 52, left: 450, shade: Color.BLUE_SHADE, top: 905, width: 60 },
] as const;
const sparkles = [
  [90, 200],
  [630, 200],
  [100, 740],
  [620, 740],
] as const;
const lightPoints = [
  [60, 70],
  [240, 92],
  [480, 70],
  [660, 92],
] as const;

export function drawBonusOwner(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(BONUS_PAGE_WIDTH_IN_PIXELS, BONUS_PAGE_HEIGHT_IN_PIXELS);
  bonusFrame(drawing);
  stringLights(drawing, { points: lightPoints, seed: 21, spacing: 50 });
  santaHat(drawing, { brimY: 250, centerX: 360, tilt: -6, width: 220 });
  ribbonBanner(drawing, { centerX: 360, centerY: 330, height: 84, width: 480 });
  drawing.shape(rectangle({ height: 150, left: 110, top: 400, width: 500 }, 0.08), {
    colorWidth: 7,
    fill: Color.WHITE,
    lineWidth: 6,
  });
  drawing.line('M150 510L570 510', { colorWidth: 4, lineWidth: 3.5 });
  for (const [centerX, centerY] of hollies) {
    holly(drawing, { angle: centerX < 360 ? 20 : -20, centerX, centerY, size: 0.7 });
  }
  drawing.shape(rectangle({ height: 70, left: 210, top: 590, width: 300 }, 0.2), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  drawing.line('M330 640L490 640', { colorWidth: 4, lineWidth: 3.5 });
  drawing.shape(
    'M38 830C140 806 260 820 360 836C470 852 580 818 682 826L682 950C682 968 670 980 652 980L68 980C50 980 38 968 38 950Z',
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5, stroke: Color.SNOW_EDGE },
  );
  character(drawing, sprites(SpriteName.CRISPIM_07), { baseY: 960, centerX: 160, height: 250 });
  character(drawing, sprites(SpriteName.RUBI_01), { baseY: 960, centerX: 360, height: 240 });
  character(drawing, sprites(SpriteName.ALGODAO), { baseY: 970, centerX: 560, height: 507 * 0.42 });
  for (const present of presents) {
    gift(drawing, present);
  }
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 16 });
  }
  return drawing;
}
