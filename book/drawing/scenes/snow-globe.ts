import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { circle, star } from '#drawing/kit/path.ts';
import { bunny } from '#drawing/parts/animals.ts';
import { character } from '#drawing/parts/character.ts';
import { holly } from '#drawing/parts/holly.ts';
import { house, pine } from '#drawing/parts/landscape.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { snowflake, sparkleStar } from '#drawing/parts/sky.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum GlobeColor {
  GLASS = '#e8f4fc',
  GLASS_SHADE = '#d4ebf8',
  PEACH = '#f6c9a6',
  PEACH_SHADE = '#e7ad84',
  WALL = '#ece3f7',
}

const sparkles = [
  [60, 80],
  [180, 40],
  [560, 50],
  [680, 120],
  [40, 320],
  [690, 340],
  [90, 560],
  [640, 600],
] as const;
const flakes = [
  [200, 220],
  [300, 170],
  [440, 190],
  [520, 280],
  [160, 330],
  [600, 400],
  [360, 300],
  [250, 450],
  [480, 420],
] as const;
const globe = circle(360, 400, 290);
const rim = { height: 40, left: 120, top: 650, width: 480 } as const;
const plinth = { height: 40, left: 90, top: 840, width: 540 } as const;

export function drawSnowGlobe(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 910L-10 910Z', {
    fill: GlobeColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 16 });
  }
  drawing.shape(globe, {
    colorWidth: 8,
    fill: GlobeColor.GLASS,
    lineWidth: 7,
    shades: [{ fill: GlobeColor.GLASS_SHADE, path: circle(380, 420, 286) }],
  });
  drawing.shape(
    'M100 515C200 470 300 500 360 520C440 490 560 470 620 515L604 560C540 640 460 690 360 690C260 690 180 640 116 560Z',
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5, stroke: Color.SNOW_EDGE },
  );
  house(drawing, {
    baseY: 560,
    height: 140,
    left: 260,
    wall: GlobeColor.PEACH,
    wallShade: GlobeColor.PEACH_SHADE,
    width: 200,
  });
  pine(drawing, { baseY: 580, centerX: 170, height: 200, width: 90 });
  pine(drawing, { baseY: 580, centerX: 560, height: 220, width: 100 });
  character(drawing, sprites(SpriteName.ALGODAO_04), { baseY: 650, centerX: 470, height: 145 });
  bunny(drawing, { baseY: 660, centerX: 220, size: 0.3 });
  for (const [centerX, centerY] of flakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  drawGlobeBase(drawing);
  return drawing;
}

function drawGlobeBase(drawing: Drawing): void {
  drawing.shape(globe, { colorWidth: 8, fill: Color.NONE, lineFill: Color.NONE, lineWidth: 7 });
  drawing.paint('M170 260C200 190 260 150 320 140C270 170 230 210 210 270Z', {
    fill: Color.WHITE,
    opacity: '0.7',
  });
  drawing.shape(
    'M140 660L580 660L620 820C620 850 600 870 570 870L150 870C120 870 100 850 100 820Z',
    {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: 'M460 650L640 650L640 880L460 880Z' }],
    },
  );
  drawing.shape(rectangle(rim, 0.3), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: rightShade(rim) }],
  });
  for (let starX = 190; starX < 560; starX += 90) {
    drawing.shape(star(starX, 770, 22, 10), { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 });
  }
  drawing.shape(rectangle(plinth, 0.3), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: rightShade(plinth) }],
  });
  holly(drawing, { angle: -20, centerX: 130, centerY: 840, size: 0.8 });
  holly(drawing, { angle: 20, centerX: 600, centerY: 840, size: 0.8 });
}
