import { Color } from '#drawing/kit/color';
import { Drawing } from '#drawing/kit/drawing';
import { circle, lens, pointedStar, star } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { snowflake, sparkleStar } from '#drawing/parts/sky';

enum MandalaColor {
  BACKDROP = '#dceffb',
}

const CENTER_X = 360;
const CENTER_Y = 450;
const branches = [
  { distance: -110, length: 90 },
  { distance: -180, length: 70 },
  { distance: -240, length: 50 },
] as const;
const corners = [
  [60, 60],
  [660, 60],
  [60, 840],
  [660, 840],
] as const;

export function drawSnowflakeMandala(): Drawing {
  const drawing = new Drawing(720, 900);
  drawing.shape(circle(CENTER_X, CENTER_Y, 340), {
    colorWidth: 6,
    fill: MandalaColor.BACKDROP,
    lineWidth: 5,
  });
  for (let index = 0; index < 24; index += 1) {
    drawing.group({ left: CENTER_X, rotation: index * 15, top: CENTER_Y }, () => {
      drawing.shape(circle(0, -318, 10), {
        colorWidth: 4,
        fill: index % 2 === 1 ? Color.BLUE : Color.GOLD,
        lineWidth: 3.5,
      });
    });
  }
  drawing.shape(circle(CENTER_X, CENTER_Y, 300), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  for (let index = 0; index < 6; index += 1) {
    drawing.group({ left: CENTER_X, rotation: index * 60, top: CENTER_Y }, () => {
      drawSpoke(drawing);
    });
  }
  for (let index = 0; index < 6; index += 1) {
    drawing.group({ left: CENTER_X, rotation: index * 60 + 30, top: CENTER_Y }, () => {
      drawPetal(drawing, { fill: Color.TEAL, length: 90, shade: Color.TEAL_SHADE, width: 22 });
      drawing.shape(circle(0, -120, 9), { colorWidth: 4, fill: Color.RED, lineWidth: 3.5 });
      drawing.shape('M0 -196C-18 -212 -12 -230 0 -220C12 -230 18 -212 0 -196Z', {
        colorWidth: 4,
        fill: Color.PINK,
        lineWidth: 3.5,
      });
    });
  }
  drawCenterAndCorners(drawing);
  return drawing;
}

function drawCenterAndCorners(drawing: Drawing): void {
  drawing.shape(circle(CENTER_X, CENTER_Y, 56), {
    fill: Color.GOLD,
    shades: [{ fill: Color.GOLD_SHADE, path: circle(CENTER_X + 10, CENTER_Y + 10, 54) }],
  });
  drawing.shape(
    pointedStar({
      centerX: CENTER_X,
      centerY: CENTER_Y,
      innerRadius: 18,
      outerRadius: 40,
      pointCount: 6,
    }),
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
  drawing.shape(circle(CENTER_X, CENTER_Y, 10), { colorWidth: 4, fill: Color.RED, lineWidth: 3.5 });
  for (const [cornerX, cornerY] of corners) {
    snowflake(drawing, { centerX: cornerX, centerY: cornerY, size: 34, strokeWidth: 6 });
    sparkleStar(drawing, {
      centerX: cornerX + (cornerX < 360 ? 40 : -40),
      centerY: cornerY + (cornerY < 450 ? 60 : -60),
      size: 14,
    });
  }
}

function drawPetal(drawing: Drawing, { fill, length, shade, width }: PetalOptions): void {
  const { path } = lens({ angle: -90, centerX: 0, centerY: -length / 2, length, width });
  drawing.shape(path, {
    colorWidth: 5,
    fill,
    lineWidth: 4.5,
    shades: [
      {
        fill: shade,
        path: svgPath`M0 ${-length - 10}L${width + 10} ${-length - 10}L${width + 10} 10L0 10Z`,
      },
    ],
  });
}

function drawSpoke(drawing: Drawing): void {
  drawing.tube('M0 0L0 -270', { fill: Color.BLUE_LIGHT, innerWidth: 18 });
  for (const { distance, length } of branches) {
    for (const side of [-1, 1] as const) {
      drawing.group({ left: 0, rotation: side * 45, top: distance }, () => {
        drawing.tube(svgPath`M0 0L0 ${-length}`, { fill: Color.BLUE_LIGHT, innerWidth: 12 });
        drawing.shape(circle(0, -length - 6, 10), {
          colorWidth: 4,
          fill: Color.GOLD,
          lineWidth: 3.5,
        });
      });
    }
  }
  drawing.shape(star(0, -286, 18, 8), { colorWidth: 4.5, fill: Color.GOLD, lineWidth: 4 });
  drawPetal(drawing, { fill: Color.BLUE, length: 120, shade: Color.BLUE_SHADE, width: 30 });
  drawing.shape(circle(0, -150, 14), { colorWidth: 4.5, fill: Color.PURPLE, lineWidth: 4 });
}

type PetalOptions = { fill: string; length: number; shade: string; width: number };
