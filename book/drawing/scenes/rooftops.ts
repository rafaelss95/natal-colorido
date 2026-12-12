import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { character } from '#drawing/parts/character.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { house } from '#drawing/parts/landscape.ts';
import { cloud, moon, skySprinkle } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum RooftopColor {
  LILAC = '#e6dcf5',
  LILAC_SHADE = '#cdbfe6',
  MINT = '#cfe7c4',
  MINT_SHADE = '#b4d3a6',
  PEACH = '#f6c9a6',
  PEACH_SHADE = '#e7ad84',
}

const houses = [
  {
    baseY: 900,
    height: 210,
    left: -20,
    roof: Color.RED,
    roofShade: Color.RED_SHADE,
    wall: RooftopColor.PEACH,
    wallShade: RooftopColor.PEACH_SHADE,
    width: 250,
  },
  {
    baseY: 890,
    height: 250,
    left: 250,
    roof: Color.BLUE,
    roofShade: Color.BLUE_SHADE,
    wall: RooftopColor.MINT,
    wallShade: RooftopColor.MINT_SHADE,
    width: 220,
  },
  {
    baseY: 900,
    height: 200,
    left: 490,
    roof: Color.GREEN,
    roofShade: Color.GREEN_SHADE,
    wall: RooftopColor.LILAC,
    wallShade: RooftopColor.LILAC_SHADE,
    width: 250,
  },
] as const;
const skyPoints = [
  [260, 60],
  [380, 120],
  [460, 40],
  [40, 260],
  [240, 200],
  [680, 280],
  [420, 520],
  [60, 520],
  [680, 560],
] as const;
const lightPoints = [
  [-10, 730],
  [105, 700],
  [230, 730],
] as const;

export function drawRooftops(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 600, centerY: 110, radius: 70 });
  skySprinkle(drawing, skyPoints, 81);
  cloud(drawing, { centerX: 560, centerY: 440, width: 150 });
  cloud(drawing, { centerX: 110, centerY: 120, width: 130 });
  character(drawing, sprites(SpriteName.RUBI_02), { baseY: 430, centerX: 230, height: 230 });
  character(drawing, sprites(SpriteName.CRISPIM_09), { baseY: 520, centerX: 490, height: 280 });
  for (const options of houses) {
    house(drawing, options);
  }
  drawing.shape('M-10 880C200 860 500 880 730 870L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    stroke: Color.SNOW_EDGE,
  });
  stringLights(drawing, { points: lightPoints, seed: 5, spacing: 40 });
  return drawing;
}
