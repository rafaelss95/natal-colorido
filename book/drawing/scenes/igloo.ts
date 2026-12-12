import { Color } from '#drawing/kit/color.ts';
import { Drawing } from '#drawing/kit/drawing.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { ellipse, fixed } from '#drawing/kit/path.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { teddy } from '#drawing/parts/pets.ts';
import { snowflake, sparkleStar } from '#drawing/parts/sky.ts';

enum AuroraColor {
  BLUE = '#a6c8ff',
  BLUE_SHADE = '#7aa8f0',
  GREEN = '#7be0b8',
  GREEN_SHADE = '#4cc597',
  VIOLET = '#d4b3ff',
  VIOLET_SHADE = '#b48cf0',
}

const auroraBands = [
  { fill: AuroraColor.GREEN, shade: AuroraColor.GREEN_SHADE },
  { fill: AuroraColor.BLUE, shade: AuroraColor.BLUE_SHADE },
  { fill: AuroraColor.VIOLET, shade: AuroraColor.VIOLET_SHADE },
] as const;
const sparkles = [
  [60, 50],
  [200, 40],
  [360, 60],
  [520, 40],
  [680, 60],
  [620, 300],
  [100, 330],
  [360, 380],
] as const;
const iglooPath = 'M120 720C120 560 220 480 340 480C460 480 560 560 560 720Z';
const snowflakes = [
  [40, 600],
  [690, 620],
  [560, 880],
] as const;

export function drawIgloo(): Drawing {
  const drawing = new Drawing(720, 900);
  drawAuroraSky(drawing);
  drawing.shape('M-10 520C150 480 320 500 460 520C580 490 660 490 730 500L730 910L-10 910Z', {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: 'M-10 720L730 720L730 910L-10 910Z' }],
    stroke: Color.SNOW_EDGE,
  });
  drawIglooDome(drawing);
  teddy(drawing, {
    baseY: 800,
    centerX: 620,
    fur: Color.WHITE,
    furShade: Color.SNOW_SHADE,
    muzzle: Color.WHITE,
    scarf: Color.RED,
    size: 0.62,
  });
  drawPenguin(drawing, {
    baseY: 860,
    centerX: 150,
    isFlipped: false,
    scarf: Color.GREEN,
    size: 0.7,
  });
  drawPenguin(drawing, { baseY: 880, centerX: 280, isFlipped: true, scarf: Color.BLUE, size: 0.5 });
  drawing.shape(ellipse(450, 860, 90, 26), {
    colorWidth: 5,
    fill: Color.ICE,
    lineWidth: 4.5,
    stroke: Color.SNOW_BLUE,
  });
  drawing.group({ left: 450, scale: 0.6, top: 850 }, () => {
    drawing.shape('M-50 0C-30 -30 30 -30 50 0C30 30 -30 30 -50 0ZM50 0L80 -24L80 24Z', {
      colorWidth: 6,
      fill: Color.BLUE_LIGHT,
      lineWidth: 5,
    });
    cuteEye(drawing, { centerX: -24, centerY: -4, radiusX: 5, radiusY: 7 });
  });
  for (const [centerX, centerY] of snowflakes) {
    snowflake(drawing, { centerX, centerY, size: 12, strokeWidth: 4 });
  }
  return drawing;
}

function drawAuroraSky(drawing: Drawing): void {
  drawing.shape('M-10 -10L730 -10L730 520L-10 520Z', {
    fill: Color.NIGHT,
    lineFill: Color.WHITE,
    lineStroke: null,
    stroke: null,
  });
  for (const [index, { fill, shade }] of auroraBands.entries()) {
    const bandY = 120 + index * 70;
    drawing.shape(
      svgPath`M-10 ${bandY}C150 ${bandY - 80} 300 ${bandY + 60} 450 ${bandY - 20}C560 ${bandY - 70} 650 ${bandY} 730 ${bandY - 40}L730 ${bandY + 30}C650 ${bandY + 70} 560 ${bandY} 450 ${bandY + 50}C300 ${bandY + 130} 150 ${bandY - 10} -10 ${bandY + 70}Z`,
      {
        colorWidth: 5,
        fill,
        lineWidth: 4.5,
        shades: [
          {
            fill: shade,
            path: svgPath`M-10 ${bandY + 30}L730 ${bandY + 30}L730 ${bandY + 140}L-10 ${bandY + 140}Z`,
          },
        ],
      },
    );
  }
  for (const [centerX, centerY] of sparkles) {
    sparkleStar(drawing, { centerX, centerY, size: 12 });
  }
}

function drawIglooDome(drawing: Drawing): void {
  drawing.shape(iglooPath, {
    fill: Color.WHITE,
    shades: [{ fill: Color.ICE, path: 'M400 470L580 470L580 730L400 730Z' }],
  });
  for (const rowY of [540, 600, 660] as const) {
    const half = Math.sqrt(Math.max(220 ** 2 - (720 - rowY) ** 2 * 0.8, 0));
    drawing.line(svgPath`M${fixed(340 - half)} ${rowY}L${fixed(340 + half)} ${rowY}`, {
      clip: iglooPath,
      color: Color.SNOW_BLUE,
      colorWidth: 4,
      lineWidth: 3.5,
    });
  }
  for (const [row, rowY] of [510, 570, 630, 690].entries()) {
    for (let jointX = 150 + (row % 2 === 1 ? 30 : 0); jointX < 560; jointX += 60) {
      drawing.line(svgPath`M${jointX} ${rowY}L${jointX} ${rowY + 30}`, {
        clip: iglooPath,
        color: Color.SNOW_BLUE,
        colorWidth: 4,
        lineWidth: 3.5,
      });
    }
  }
  drawing.shape('M280 720L280 640A60 60 0 0 1 400 640L400 720Z', {
    colorWidth: 6,
    fill: Color.DARK,
    lineWidth: 5,
  });
  drawing.shape('M260 720L260 630A80 80 0 0 1 420 630L420 720', {
    colorWidth: 6,
    fill: Color.NONE,
    lineFill: Color.NONE,
    lineWidth: 5,
  });
}

function drawPenguin(drawing: Drawing, options: PenguinOptions): void {
  drawing.group(
    {
      isFlipped: options.isFlipped,
      left: options.centerX,
      scale: options.size,
      top: options.baseY,
    },
    () => {
      drawing.shape(ellipse(0, -110, 80, 110), {
        fill: Color.DARK,
        shades: [{ fill: Color.DARK_SHADE, path: ellipse(16, -100, 76, 106) }],
      });
      drawing.shape(
        'M-56 -120C-60 -40 -30 -6 0 -6C30 -6 60 -40 56 -120C40 -170 -40 -170 -56 -120Z',
        { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
      );
      drawing.shape(
        'M-50 -190C-40 -230 40 -230 50 -190C40 -164 20 -158 0 -170C-20 -158 -40 -164 -50 -190Z',
        { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
      );
      cuteEye(drawing, { centerX: -20, centerY: -196, radiusX: 7, radiusY: 9 });
      cuteEye(drawing, { centerX: 20, centerY: -196, radiusX: 7, radiusY: 9 });
      drawing.shape('M-12 -178L12 -178L0 -160Z', {
        colorWidth: 4.5,
        fill: Color.ORANGE,
        lineWidth: 4,
      });
      cheek(drawing, { centerX: -34, centerY: -176, radiusX: 9, radiusY: 6 });
      cheek(drawing, { centerX: 34, centerY: -176, radiusX: 9, radiusY: 6 });
      for (const side of [-1, 1] as const) {
        drawing.shape(
          svgPath`M${side * 76} -130C${side * 110} -110 ${side * 110} -60 ${side * 90} -40C${side * 84} -70 ${side * 80} -100 ${side * 70} -120Z`,
          { colorWidth: 6, fill: Color.DARK, lineWidth: 5 },
        );
        drawing.shape(ellipse(side * 30, -4, 28, 12), {
          colorWidth: 5,
          fill: Color.ORANGE,
          lineWidth: 4.5,
        });
      }
      drawing.shape('M-62 -150C-30 -134 30 -134 62 -150L64 -128C30 -114 -30 -114 -64 -128Z', {
        colorWidth: 6,
        fill: options.scarf,
        lineWidth: 5,
      });
    },
  );
}

type PenguinOptions = {
  baseY: number;
  centerX: number;
  isFlipped: boolean;
  scarf: string;
  size: number;
};
