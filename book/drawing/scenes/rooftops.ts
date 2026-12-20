import type { SpriteSource } from '#drawing/sprites/sprite';
import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { character } from '#drawing/parts/character';
import { stringLights } from '#drawing/parts/decorations';
import { house } from '#drawing/parts/landscape';
import { rectangle } from '#drawing/parts/shapes';
import { cloud, moon, skySprinkle } from '#drawing/parts/sky';
import { SpriteName } from '#drawing/sprites/sprite';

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
    height: 170,
    left: -60,
    roof: Color.RED,
    roofShade: Color.RED_SHADE,
    wall: RooftopColor.PEACH,
    wallShade: RooftopColor.PEACH_SHADE,
    width: 200,
  },
  {
    baseY: 900,
    height: 160,
    left: 560,
    roof: Color.GREEN,
    roofShade: Color.GREEN_SHADE,
    wall: RooftopColor.LILAC,
    wallShade: RooftopColor.LILAC_SHADE,
    width: 210,
  },
  {
    baseY: 900,
    hasChimney: false,
    height: 190,
    left: 200,
    roof: Color.BLUE,
    roofShade: Color.BLUE_SHADE,
    wall: RooftopColor.MINT,
    wallShade: RooftopColor.MINT_SHADE,
    width: 320,
  },
] as const;
const skyPoints = [
  [260, 60],
  [380, 120],
  [460, 40],
  [40, 260],
  [240, 220],
  [680, 260],
  [520, 330],
  [60, 420],
] as const;
const chimney = { height: 200, left: 384, top: 522, width: 112 } as const;
const chimneyRim = { height: 28, left: 362, top: 508, width: 156 } as const;
const ABOVE_CHIMNEY = 'M0 0H720V524H0Z';
const lightPoints = [
  [-20, 742],
  [60, 716],
  [150, 742],
] as const;

export function drawRooftops(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 600, centerY: 100, radius: 70 });
  skySprinkle(drawing, skyPoints, 81);
  cloud(drawing, { centerX: 110, centerY: 120, width: 130 });
  cloud(drawing, { centerX: 580, centerY: 330, width: 150 });
  drawing.shape(rectangle(chimney, 0.03), { colorWidth: 5, fill: Color.BRICK, lineWidth: 4.5 });
  character(drawing, sprites(SpriteName.CRISPIM_WALKING_WITH_SACK), {
    baseY: 590,
    centerX: 414,
    clip: ABOVE_CHIMNEY,
    height: 250,
  });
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
  drawing.shape(rectangle(chimneyRim, 0.3), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
  return drawing;
}
