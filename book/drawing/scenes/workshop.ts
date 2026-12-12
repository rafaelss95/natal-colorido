import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { cycleItem, itemAt } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle } from '#drawing/kit/path.ts';
import { character } from '#drawing/parts/character.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { GiftPattern, wrappedGift } from '#drawing/parts/gifts.ts';
import { palette } from '#drawing/parts/palette.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { disc, rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { moon } from '#drawing/parts/sky.ts';
import { ball, blocks, drum, windowNight } from '#drawing/parts/toys.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

enum WorkshopColor {
  WALL = '#f3dcb8',
  WALL_SHADE = '#e6c89c',
}

const giftPatterns = [GiftPattern.DOTS, GiftPattern.STARS, GiftPattern.HEARTS] as const;
const upperShelf = { height: 22, left: 420, top: 250, width: 280 } as const;
const lowerShelf = { height: 22, left: 420, top: 420, width: 280 } as const;
const truckBody = { height: 80, left: -60, top: -110, width: 120 } as const;
const paintPots = [
  { centerX: 620, centerY: 586, fill: Color.RED },
  { centerX: 650, centerY: 590, fill: Color.BLUE },
  { centerX: 678, centerY: 584, fill: Color.GOLD },
] as const;
const floorGifts = [
  { height: 100, left: 20, paletteIndex: 3, top: 760, width: 110 },
  { height: 70, left: 120, paletteIndex: 4, top: 800, width: 80 },
  { height: 110, left: 540, paletteIndex: 5, top: 780, width: 130 },
] as const;
const lightPoints = [
  [-10, 30],
  [180, 44],
  [360, 30],
  [540, 44],
  [730, 30],
] as const;

export function drawWorkshop(sprites: SpriteSource): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 640L-10 640Z', {
    fill: WorkshopColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let boardX = 40; boardX < 720; boardX += 80) {
    drawing.line(svgPath`M${boardX} -10L${boardX} 640`, {
      color: WorkshopColor.WALL_SHADE,
      colorWidth: 4,
      lineWidth: 3,
    });
  }
  windowNight(drawing, { height: 230, left: 60, top: 70, width: 200 });
  moon(drawing, { centerX: 210, centerY: 120, radius: 26 });
  stringLights(drawing, { points: lightPoints, seed: 4 });
  drawShelves(drawing);
  drawing.shape('M-10 640L730 640L730 910L-10 910Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M-10 760L730 760L730 910L-10 910Z' }],
  });
  for (let boardX = 0; boardX < 730; boardX += 90) {
    drawing.line(svgPath`M${boardX} 640L${boardX - 30} 910`, {
      color: Color.WOOD_SHADE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  character(drawing, sprites(SpriteName.CRISPIM_03), { baseY: 850, centerX: 250, height: 420 });
  drawBench(drawing);
  for (const { paletteIndex, ...present } of floorGifts) {
    wrappedGift(drawing, {
      ...present,
      ...itemAt(palette, paletteIndex),
      pattern: cycleItem(giftPatterns, paletteIndex),
      seed: paletteIndex,
    });
  }
  return drawing;
}

function drawBench(drawing: Drawing): void {
  drawing.shape('M380 600L710 600L710 630L380 630Z', {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: 'M380 620L710 620L710 636L380 636Z' }],
  });
  for (const legX of [400, 680] as const) {
    const leg = { height: 200, left: legX - 12, top: 630, width: 24 };
    drawing.shape(rectangle(leg, 0.1), {
      colorWidth: 6,
      fill: Color.WOOD,
      lineWidth: 5,
      shades: [{ fill: Color.WOOD_SHADE, path: rightShade(leg) }],
    });
  }
  drawing.shape(rectangle({ height: 16, left: 392, top: 720, width: 300 }, 0.3), {
    colorWidth: 5,
    fill: Color.WOOD_SHADE,
    lineWidth: 4.5,
  });
  drawToyTruck(drawing);
  drawing.shape('M560 590L640 520L652 532L572 602Z', {
    colorWidth: 5,
    fill: Color.WOOD,
    lineWidth: 4.5,
  });
  drawing.shape(rectangle({ height: 26, left: 628, top: 494, width: 48 }, 0.2), {
    colorWidth: 5,
    fill: Color.GRAY,
    lineWidth: 4.5,
  });
  for (const { centerX, centerY, fill } of paintPots) {
    drawing.shape(
      rectangle({ height: 20, left: centerX - 10, top: centerY - 18, width: 20 }, 0.2),
      { colorWidth: 4, fill, lineWidth: 3.5 },
    );
  }
}

function drawToyTruck(drawing: Drawing): void {
  drawing.group({ left: 470, scale: 0.55, top: 600 }, () => {
    drawing.shape(rectangle(truckBody, 0.08), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: rightShade(truckBody) }],
    });
    drawing.shape(rectangle({ height: 44, left: -40, top: -150, width: 50 }, 0.08), {
      colorWidth: 6,
      fill: Color.BLUE,
      lineWidth: 5,
    });
    drawing.shape(rectangle({ height: 34, left: 20, top: -140, width: 26 }, 0.15), {
      colorWidth: 6,
      fill: Color.DARK,
      lineWidth: 5,
    });
    for (const wheelX of [-34, 34] as const) {
      disc(drawing, {
        centerX: wheelX,
        centerY: -26,
        fill: Color.DARK,
        radius: 26,
        shade: Color.DARK_SHADE,
      });
      drawing.shape(circle(wheelX, -26, 9), { colorWidth: 4, fill: Color.GOLD, lineWidth: 3.5 });
    }
  });
}

function drawShelves(drawing: Drawing): void {
  drawing.shape(rectangle(upperShelf, 0.2), {
    colorWidth: 6,
    fill: Color.WOOD,
    lineWidth: 5,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(upperShelf) }],
  });
  teddy(drawing, { baseY: 250, centerX: 480, size: 0.38 });
  ball(drawing, {
    centerX: 590,
    centerY: 214,
    fill: Color.BLUE,
    radius: 34,
    shade: Color.BLUE_SHADE,
  });
  blocks(drawing, { baseY: 250, count: 3, left: 630, size: 30 });
  drawing.shape(rectangle(lowerShelf, 0.2), {
    colorWidth: 6,
    fill: Color.WOOD,
    lineWidth: 5,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(lowerShelf) }],
  });
  drum(drawing, { baseY: 420, centerX: 480, height: 60, width: 90 });
  for (const [index, centerX] of [560, 610, 660].entries()) {
    wrappedGift(drawing, {
      ...itemAt(palette, index),
      height: 60,
      left: centerX - 22,
      pattern: itemAt(giftPatterns, index),
      seed: index,
      top: 360,
      width: 44,
    });
  }
}
