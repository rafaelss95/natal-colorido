import type { SpriteSource } from '#drawing/sprites/sprite';
import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { star } from '#drawing/kit/path';
import { bird } from '#drawing/parts/animals';
import { character } from '#drawing/parts/character';
import { ground, pine } from '#drawing/parts/landscape';
import { rectangle, rightShade } from '#drawing/parts/shapes';
import { skySprinkle } from '#drawing/parts/sky';
import { SpriteName } from '#drawing/sprites/sprite';

const groundLetters = [
  { angle: -15, centerX: 60, centerY: 780 },
  { angle: 10, centerX: 235, centerY: 860 },
  { angle: 4, centerX: 100, centerY: 878 },
  { angle: -8, centerX: 668, centerY: 878 },
] as const;
const flyingLetters = [
  { angle: -20, centerX: 250, centerY: 330 },
  { angle: 15, centerX: 95, centerY: 390 },
  { angle: 5, centerX: 305, centerY: 440 },
] as const;
const envelopeBody = { height: 80, left: -60, top: -40, width: 120 } as const;
const post = { height: 260, left: -14, top: -260, width: 28 } as const;
const skyPoints = [
  [60, 60],
  [200, 40],
  [340, 90],
  [500, 50],
  [660, 80],
  [120, 200],
  [640, 230],
  [380, 210],
] as const;

export function drawSantaLetters(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  skySprinkle(drawing, skyPoints, 141);
  pine(drawing, { baseY: 520, centerX: 60, height: 300, width: 140 });
  pine(drawing, { baseY: 520, centerX: 680, height: 320, width: 150 });
  ground(drawing, 540);
  drawMailbox(drawing);
  character(drawing, sprites(SpriteName.CRISPIM_WALKING_WITH_SACK), {
    baseY: 875,
    centerX: 490,
    height: 470,
  });
  for (const placement of groundLetters) {
    drawEnvelope(drawing, { ...placement, size: 0.7 });
  }
  for (const placement of flyingLetters) {
    drawEnvelope(drawing, { ...placement, size: 0.55 });
  }
  bird(drawing, {
    centerX: 600,
    centerY: 345 - 60,
    fill: Color.RED,
    shade: Color.RED_SHADE,
    size: 0.4,
  });
  return drawing;
}

function drawEnvelope(
  drawing: Drawing,
  { angle, centerX, centerY, size }: EnvelopePlacement,
): void {
  drawing.group({ left: centerX, rotation: angle, scale: size, top: centerY }, () => {
    drawing.shape(rectangle(envelopeBody, 0.06), {
      colorWidth: 6,
      fill: Color.WHITE,
      lineWidth: 5,
      shades: [{ fill: Color.ICING_SHADE, path: rightShade(envelopeBody, 0.25) }],
    });
    drawing.line('M-60 -40L0 6L60 -40', { colorWidth: 5, lineWidth: 4.5 });
    drawing.shape('M-6 0C-24 -14 -14 -30 0 -18C14 -30 24 -14 6 0L0 6Z', {
      colorWidth: 4,
      fill: Color.RED,
      lineWidth: 3.5,
    });
    drawing.shape(rectangle({ height: 22, left: 34, top: -30, width: 18 }, 0.1), {
      colorWidth: 3.5,
      fill: Color.BLUE,
      lineWidth: 3,
    });
  });
}

function drawMailbox(drawing: Drawing): void {
  drawing.group({ left: 170, scale: 0.72, top: 820 }, () => {
    drawing.shape(rectangle(post, 0.2), {
      fill: Color.WOOD,
      shades: [{ fill: Color.WOOD_SHADE, path: rightShade(post) }],
    });
    drawing.shape('M-90 -260L-90 -400A90 70 0 0 1 90 -400L90 -260Z', {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: 'M40 -480L110 -480L110 -250L40 -250Z' }],
    });
    drawing.shape('M-90 -260L-90 -400A90 70 0 0 1 90 -400', {
      fill: Color.NONE,
      lineFill: Color.NONE,
    });
    drawing.shape(rectangle({ height: 20, left: -60, top: -360, width: 120 }, 0.4), {
      colorWidth: 5,
      fill: Color.DARK,
      lineWidth: 4.5,
    });
    drawing.tube('M90 -330L130 -330L130 -420', { fill: Color.GOLD, innerWidth: 10 });
    drawing.shape('M130 -420L180 -410L130 -390Z', {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
    });
    drawing.shape(
      'M-98 -408C-98 -492 98 -492 98 -408C84 -440 50 -458 0 -458C-50 -458 -84 -440 -98 -408Z',
      { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
    );
    drawing.shape(star(0, -300, 22, 10), { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 });
  });
}

type EnvelopePlacement = { angle: number; centerX: number; centerY: number; size: number };
