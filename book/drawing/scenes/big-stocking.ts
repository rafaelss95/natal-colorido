import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { circle, star } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';
import { candyCane } from '#drawing/parts/decorations.ts';
import { gift } from '#drawing/parts/gifts.ts';
import { holly } from '#drawing/parts/holly.ts';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { disc, rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { snowflake } from '#drawing/parts/sky.ts';

enum StockingColor {
  WALL = '#e6f1e1',
  WALL_SHADE = '#d2e5ca',
}

const shelf = { height: 40, left: 30, top: 80, width: 660 } as const;
const truckBody = { height: 80, left: -60, top: -110, width: 120 } as const;
const cuff = { height: 90, left: 180, top: 290, width: 360 } as const;

export function drawBigStocking(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape('M-10 -10L730 -10L730 910L-10 910Z', {
    fill: StockingColor.WALL,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (let dotY = 40; dotY < 900; dotY += 80) {
    for (let dotX = 40; dotX < 720; dotX += 80) {
      const offset = Math.floor(dotY / 80) % 2 === 1 ? 40 : 0;
      drawing.paint(circle(dotX + offset, dotY, 5), { fill: StockingColor.WALL_SHADE });
    }
  }
  drawing.shape(rectangle(shelf, 0.3), {
    fill: Color.WOOD,
    shades: [{ fill: Color.WOOD_SHADE, path: rightShade(shelf) }],
  });
  drawing.tube('M30 120Q200 190 360 130Q520 190 690 120', { fill: Color.GREEN, innerWidth: 24 });
  for (const hollyX of [120, 250, 470, 600] as const) {
    holly(drawing, { centerX: hollyX, centerY: 152, size: 0.6 });
  }
  drawing.line('M360 120L360 200', { colorWidth: 6, lineWidth: 5 });
  drawToys(drawing);
  drawSock(drawing);
  gift(drawing, {
    fill: Color.BLUE,
    height: 110,
    left: 60,
    shade: Color.BLUE_SHADE,
    top: 760,
    width: 120,
  });
  gift(drawing, {
    fill: Color.GOLD,
    height: 60,
    left: 600,
    ribbon: Color.RED,
    ribbonShade: Color.RED_SHADE,
    shade: Color.GOLD_SHADE,
    top: 800,
    width: 90,
  });
  return drawing;
}

function drawSock(drawing: Drawing): void {
  drawing.shape(
    'M200 300L520 300L520 600C520 640 540 660 580 680C640 710 650 780 600 820C560 850 500 850 440 820L260 730C220 710 200 680 200 640Z',
    {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: 'M420 290L700 290L700 860L420 860Z' }],
    },
  );
  for (let row = 0; row * 70 + 400 < 620; row += 1) {
    const starY = 400 + row * 70;
    for (let column = 0; column < 4; column += 1) {
      const starX = 240 + column * 80 + (row % 2 === 1 ? 40 : 0);
      if (starX >= 520) {
        continue;
      }
      drawing.shape(star(starX, starY, 18, 8), {
        colorWidth: 4,
        fill: Color.WHITE,
        lineWidth: 3.5,
      });
    }
  }
  snowflake(drawing, { centerX: 560, centerY: 750, size: 40, strokeWidth: 6 });
  drawing.shape('M600 820C560 850 500 850 440 820L470 760C520 780 560 790 600 820Z', {
    colorWidth: 6,
    fill: Color.GREEN,
    lineWidth: 5,
  });
  drawing.shape(rectangle(cuff, 0.2), {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICING_SHADE, path: rightShade(cuff) }],
  });
  for (let puffX = 200; puffX < 540; puffX += 40) {
    drawing.shape(circle(puffX, 334, 10), {
      colorWidth: 0.1,
      fill: Color.GRAY_SHADE,
      lineFill: Color.WHITE,
      lineWidth: 0.1,
      only: Version.COLOR,
      stroke: null,
    });
  }
  drawing.line('M500 290L500 200', { colorWidth: 6, lineWidth: 5 });
}

function drawToys(drawing: Drawing): void {
  teddy(drawing, { baseY: 330, centerX: 250, scarf: Color.BLUE, size: 0.55 });
  candyCane(drawing, { bottom: 360, left: 470, top: 190 });
  drawing.group({ left: 320, rotation: -20, scale: 0.4, top: 250 }, () => {
    drawing.shape(rectangle(truckBody, 0.08), {
      fill: Color.RED,
      shades: [{ fill: Color.RED_SHADE, path: rightShade(truckBody) }],
    });
    drawing.shape(rectangle({ height: 44, left: -40, top: -150, width: 50 }, 0.08), {
      colorWidth: 6,
      fill: Color.BLUE,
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
    }
  });
  ornament(drawing, {
    centerX: 540,
    centerY: 290,
    fill: Color.PURPLE,
    pattern: OrnamentPattern.DOTS,
    radius: 34,
    shade: Color.PURPLE_SHADE,
  });
  drawing.shape(star(400, 230, 40, 18), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: star(406, 236, 40, 18) }],
  });
}
