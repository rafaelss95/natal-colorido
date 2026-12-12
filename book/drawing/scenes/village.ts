import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { fixed, star } from '#drawing/kit/path.ts';
import { bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { bell } from '#drawing/parts/decorations.ts';
import { fence, house, lampPost, pine } from '#drawing/parts/landscape.ts';
import { box } from '#drawing/parts/shapes.ts';
import { moon, skySprinkle, snowflake } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum VillageColor {
  CHURCH = '#f2e6d0',
  CHURCH_SHADE = '#dccbad',
  MINT = '#cfe7c4',
  MINT_SHADE = '#b4d3a6',
  PATH = '#e9eef4',
  PEACH = '#f6c9a6',
  PEACH_SHADE = '#e7ad84',
}

const pines = [
  { baseY: 600, centerX: 250, height: 150, width: 70 },
  { baseY: 610, centerX: 470, height: 140, width: 66 },
  { baseY: 640, centerX: 700, height: 200, width: 90 },
] as const;
const steps = [680, 740, 810, 880] as const;
const snowflakes = [
  [40, 700],
  [680, 720],
  [200, 880],
  [600, 900],
] as const;
const skyPoints = [
  [200, 60],
  [320, 120],
  [430, 50],
  [560, 100],
  [680, 60],
  [260, 220],
  [640, 200],
  [30, 230],
  [500, 200],
] as const;

export function drawVillage(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  moon(drawing, { centerX: 90, centerY: 90, radius: 46 });
  skySprinkle(drawing, skyPoints, 21);
  drawing.shape('M-10 470C140 430 300 450 420 470C540 440 640 430 730 450L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: 'M-10 600L730 600L730 910L-10 910Z' }],
    stroke: Color.SNOW_EDGE,
  });
  drawChurch(drawing, { baseY: 520, height: 170, left: 280, width: 170 });
  house(drawing, {
    baseY: 560,
    door: Color.RED,
    height: 150,
    left: 40,
    roof: Color.GREEN,
    roofShade: Color.GREEN_SHADE,
    wall: VillageColor.PEACH,
    wallShade: VillageColor.PEACH_SHADE,
    width: 190,
  });
  house(drawing, {
    baseY: 560,
    door: Color.BLUE,
    height: 160,
    left: 500,
    roof: Color.RED,
    roofShade: Color.RED_SHADE,
    wall: VillageColor.MINT,
    wallShade: VillageColor.MINT_SHADE,
    width: 180,
  });
  for (const tree of pines) {
    pine(drawing, tree);
  }
  drawStreet(drawing, sprites);
  return drawing;
}

function drawStreet(drawing: Drawing, sprites: SpriteSource): void {
  drawing.shape('M-10 640C160 620 300 650 420 640C560 628 640 640 730 636L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: 'M-10 780L730 780L730 910L-10 910Z' }],
    stroke: Color.SNOW_EDGE,
  });
  drawing.shape('M300 910C320 820 340 720 360 640L410 640C420 720 440 820 470 910Z', {
    colorWidth: 5,
    fill: VillageColor.PATH,
    lineWidth: 4.5,
  });
  for (const stepY of steps) {
    drawing.line(
      svgPath`M${fixed(350 + (stepY - 640) * -0.1)} ${stepY}L${fixed(420 + (stepY - 640) * 0.1)} ${stepY}`,
      { color: Color.GRAY, colorWidth: 4, lineWidth: 3 },
    );
  }
  lampPost(drawing, { baseY: 780, centerX: 250, height: 190 });
  lampPost(drawing, { baseY: 780, centerX: 540, height: 190 });
  character(drawing, sprites(SpriteName.ALGODAO_06), { baseY: 880, centerX: 120, height: 230 });
  bunny(drawing, { baseY: 870, centerX: 640, isFlipped: true, size: 0.45 });
  fence(drawing, { baseY: 870, height: 60, left: 560, right: 720, spacing: 50 });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 11, strokeWidth: 4 });
  }
}

function drawChurch(drawing: Drawing, { baseY, height, left, width }: ChurchFrame): void {
  const towerWidth = width * 0.36;
  const towerLeft = left + width / 2 - towerWidth / 2;
  const towerCenter = towerLeft + towerWidth / 2;
  box(drawing, {
    amount: 0.02,
    fill: VillageColor.CHURCH,
    height: 160,
    left: towerLeft,
    shade: VillageColor.CHURCH_SHADE,
    top: baseY - height - 160,
    width: towerWidth,
  });
  drawing.shape(
    `M${fixed(towerLeft - 10)} ${fixed(baseY - height - 158)}L${fixed(towerCenter)} ${fixed(baseY - height - 270)}L${fixed(towerLeft + towerWidth + 10)} ${fixed(baseY - height - 158)}Z`,
    {
      fill: Color.BLUE,
      shades: [
        {
          fill: Color.BLUE_SHADE,
          path: `M${fixed(towerCenter)} ${fixed(baseY - height - 280)}L${fixed(towerLeft + towerWidth + 30)} ${fixed(baseY - height - 280)}L${fixed(towerLeft + towerWidth + 30)} ${fixed(baseY - height - 150)}L${fixed(towerCenter)} ${fixed(baseY - height - 150)}Z`,
        },
      ],
    },
  );
  drawing.shape(star(towerCenter, baseY - height - 290, 20, 9), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
  });
  bell(drawing, { centerX: towerCenter, centerY: baseY - height - 96, size: 0.3 });
  const archRadius = fixed(towerWidth / 2 - 10);
  drawing.shape(
    `M${fixed(towerLeft + 10)} ${fixed(baseY - height - 60)}A${archRadius} ${archRadius} 0 0 1 ${fixed(towerLeft + towerWidth - 10)} ${fixed(baseY - height - 60)}`,
    { colorWidth: 5, fill: Color.NONE, lineFill: Color.NONE, lineWidth: 4.5 },
  );
  house(drawing, {
    baseY,
    door: Color.RED,
    height,
    left,
    roof: Color.BLUE,
    roofShade: Color.BLUE_SHADE,
    wall: VillageColor.CHURCH,
    wallShade: VillageColor.CHURCH_SHADE,
    width,
  });
}

type ChurchFrame = { baseY: number; height: number; left: number; width: number };
