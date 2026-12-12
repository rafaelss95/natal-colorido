import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, lens } from '#drawing/kit/path.ts';
import { character } from '#drawing/parts/character.ts';
import { candle, stringLights, wreath } from '#drawing/parts/decorations.ts';
import { holly } from '#drawing/parts/holly.ts';
import { pine } from '#drawing/parts/landscape.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum PorchColor {
  GLASS = '#bfe3f7',
  STONE = '#c9c2b8',
  STONE_SHADE = '#b5ada2',
  WALL = '#f2d6b3',
  WALL_SHADE = '#e3bd92',
}

const doorFrame = { height: 610, left: 190, top: 150, width: 340 } as const;
const doorPanels = [
  { height: 120, left: 250, top: 470, width: 90 },
  { height: 120, left: 380, top: 470, width: 90 },
  { height: 110, left: 250, top: 620, width: 90 },
  { height: 110, left: 380, top: 620, width: 90 },
] as const;
const leaves = [
  [210, 190],
  [300, 182],
  [420, 182],
  [510, 190],
] as const;
const doormat = { height: 60, left: 240, top: 772, width: 240 } as const;
const lightPoints = [
  [170, 170],
  [260, 120],
  [360, 104],
  [460, 120],
  [550, 170],
] as const;

export function drawFrontDoor(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 760L-10 760Z', {
    fill: PorchColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let row = 0; row * 50 + 20 < 760; row += 1) {
    const rowY = 20 + row * 50;
    drawing.line(svgPath`M-10 ${rowY}L730 ${rowY}`, {
      color: PorchColor.WALL_SHADE,
      colorWidth: 3,
      lineWidth: 2.5,
    });
    for (let jointX = row % 2 === 0 ? 0 : 60; jointX < 730; jointX += 120) {
      drawing.line(svgPath`M${jointX} ${rowY}L${jointX} ${rowY + 50}`, {
        color: PorchColor.WALL_SHADE,
        colorWidth: 3,
        lineWidth: 2.5,
      });
    }
  }
  drawDoor(drawing);
  drawLanterns(drawing);
  drawPorch(drawing);
  drawBoot(drawing, 120, 860);
  drawBoot(drawing, 170, 870);
  drawing.shape('M560 880L580 790L680 790L700 880Z', {
    fill: Color.BRICK,
    shades: [{ fill: Color.BRICK_SHADE, path: 'M650 780L710 780L710 890L650 890Z' }],
  });
  pine(drawing, { baseY: 790, centerX: 630, height: 230, width: 110 });
  character(drawing, sprites(SpriteName.ALGODAO_03), { baseY: 884, centerX: 58, height: 185 });
  holly(drawing, { centerX: 620, centerY: 820, size: 0.7 });
  return drawing;
}

function drawPorch(drawing: Drawing): void {
  drawing.shape('M-10 760L730 760L730 910L-10 910Z', {
    fill: PorchColor.STONE,
    shades: [{ fill: PorchColor.STONE_SHADE, path: 'M-10 840L730 840L730 910L-10 910Z' }],
  });
  drawing.shape(rectangle(doormat, 0.2), {
    fill: Color.GREEN,
    shades: [{ fill: Color.GREEN_SHADE, path: rightShade(doormat) }],
  });
  for (let stitchX = 264; stitchX < 470; stitchX += 34) {
    drawing.line(svgPath`M${stitchX} 784L${stitchX + 14} 820`, {
      color: Color.GREEN_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
}

function drawBoot(drawing: Drawing, left: number, baseY: number): void {
  drawing.group({ left, top: baseY }, () => {
    drawing.shape('M-20 0L-20 -90L20 -90L20 -30C40 -30 60 -24 60 -10L60 0Z', {
      fill: Color.BLUE,
      shades: [{ fill: Color.BLUE_SHADE, path: 'M4 -100L70 -100L70 10L4 10Z' }],
    });
    drawing.shape(rectangle({ height: 22, left: -26, top: -104, width: 52 }, 0.4), {
      colorWidth: 5,
      fill: Color.WHITE,
      lineWidth: 4.5,
    });
  });
}

function drawDoor(drawing: Drawing): void {
  drawing.shape(rectangle(doorFrame, 0.04), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: rightShade(doorFrame, 0.15) }],
  });
  drawing.shape('M220 760L220 300A140 140 0 0 1 500 300L500 760Z', {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M430 140L520 140L520 770L430 770Z' }],
  });
  for (const panel of doorPanels) {
    drawing.shape(rectangle(panel, 0.08), {
      colorWidth: 5,
      fill: Color.NONE,
      lineFill: Color.NONE,
      lineWidth: 4.5,
    });
  }
  drawing.shape('M270 380L270 320A90 90 0 0 1 450 320L450 380Z', {
    colorWidth: 6,
    fill: PorchColor.GLASS,
    lineWidth: 5,
  });
  drawing.line('M360 230L360 380M270 330L450 330', { colorWidth: 5, lineWidth: 4.5 });
  wreath(drawing, { centerX: 360, centerY: 330, radius: 96 });
  drawing.shape(circle(470, 560, 10), { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 });
  drawing.tube('M170 170Q260 220 360 150Q460 220 550 170', { fill: Color.GREEN, innerWidth: 26 });
  for (const [centerX, centerY] of leaves) {
    drawing.shape(lens({ angle: 30, centerX, centerY, length: 40, width: 10 }).path, {
      colorWidth: 4,
      fill: Color.GREEN_LIGHT,
      lineWidth: 3.5,
    });
  }
  stringLights(drawing, { points: lightPoints, seed: 9, spacing: 48 });
}

function drawLanterns(drawing: Drawing): void {
  for (const lampX of [120, 600] as const) {
    drawing.shape(rectangle({ height: 100, left: lampX - 34, top: 380, width: 68 }, 0.1), {
      colorWidth: 6,
      fill: Color.DARK,
      lineWidth: 5,
    });
    const glass = { height: 76, left: lampX - 24, top: 392, width: 48 };
    drawing.shape(rectangle(glass, 0.08), {
      colorWidth: 5,
      fill: Color.WARM_LIGHT,
      lineWidth: 4.5,
      shades: [{ fill: Color.GOLD_LIGHT, path: rightShade(glass, 0.35) }],
    });
    candle(drawing, {
      baseY: 462,
      centerX: lampX,
      fill: Color.WHITE,
      height: 36,
      shade: Color.ICING_SHADE,
      width: 18,
    });
    drawing.shape(svgPath`M${lampX - 44} 384L${lampX + 44} 384L${lampX} 344Z`, {
      colorWidth: 6,
      fill: Color.DARK,
      lineWidth: 5,
    });
    drawing.line(svgPath`M${lampX} 344L${lampX} 320`, { colorWidth: 6, lineWidth: 5 });
  }
}
