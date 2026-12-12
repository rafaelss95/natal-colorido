import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, fixed } from '#drawing/kit/path.ts';
import { cheek, cuteEye } from '#drawing/parts/face.ts';
import { holly } from '#drawing/parts/holly.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';

const mittens = [
  { centerX: -140, centerY: -306 },
  { centerX: 138, centerY: -212 },
] as const;
const hatCrown = { height: 92, left: -46, top: -500, width: 92 } as const;
const hatBand = { height: 22, left: -46, top: -440, width: 92 } as const;

export function snowman(drawing: Drawing, options: SnowmanOptions): void {
  const scarf = options.scarf ?? Color.GREEN;
  const scarfShade = options.scarfShade ?? Color.GREEN_SHADE;
  drawing.group({ left: options.centerX, scale: options.size ?? 1, top: options.baseY }, () => {
    const leftArm = options.isWaving === false ? 'M-58 -240L-120 -190' : 'M-58 -250L-130 -300';
    drawing.tube(leftArm, { fill: Color.BROWN, innerWidth: 9 });
    drawing.tube('M58 -250L132 -214', { fill: Color.BROWN, innerWidth: 9 });
    drawing.line('M-104 -284L-112 -312M118 -222L130 -246', {
      color: Color.BROWN_SHADE,
      colorWidth: 6,
      lineWidth: 5,
    });
    drawing.shape(ellipse(0, -90, 100, 92), {
      fill: Color.WHITE,
      shades: [{ fill: Color.SNOW_SHADE, path: ellipse(26, -76, 96, 88) }],
    });
    drawing.shape(ellipse(0, -240, 74, 70), {
      fill: Color.WHITE,
      shades: [{ fill: Color.SNOW_SHADE, path: ellipse(20, -228, 70, 66) }],
    });
    for (const buttonY of [-270, -238, -206] as const) {
      drawing.shape(circle(0, buttonY, 9), { colorWidth: 4, fill: Color.DARK, lineWidth: 3.5 });
    }
    for (const { centerX, centerY } of mittens) {
      drawing.shape(ellipse(centerX, centerY, 18, 16), {
        colorWidth: 5,
        fill: Color.RED,
        lineWidth: 4.5,
        shades: [{ fill: Color.RED_SHADE, path: ellipse(centerX + 4, centerY + 4, 16, 14) }],
      });
    }
    drawing.shape(circle(0, -360, 60), {
      fill: Color.WHITE,
      shades: [{ fill: Color.SNOW_SHADE, path: circle(16, -348, 56) }],
    });
    snowmanScarf(drawing, scarf, scarfShade);
    snowmanFace(drawing);
    if (options.hasHat !== false) {
      snowmanHat(drawing);
    }
  });
}

function snowmanFace(drawing: Drawing): void {
  cuteEye(drawing, { centerX: -22, centerY: -372, radiusX: 9, radiusY: 12 });
  cuteEye(drawing, { centerX: 22, centerY: -372, radiusX: 9, radiusY: 12 });
  drawing.shape('M-4 -356L44 -346L-4 -338Z', {
    colorWidth: 5,
    fill: Color.ORANGE,
    lineWidth: 4.5,
    shades: [{ fill: Color.ORANGE_SHADE, path: 'M-10 -347L50 -347L50 -330L-10 -330Z' }],
  });
  for (let index = 0; index < 5; index += 1) {
    const pebbleX = -24 + index * 12;
    drawing.shape(circle(pebbleX, -332 + 7 * (1 - (pebbleX / 26) ** 2), 4), {
      colorWidth: 3,
      fill: Color.DARK,
      lineWidth: 3,
    });
  }
  cheek(drawing, { centerX: -38, centerY: -346, radiusX: 11, radiusY: 7 });
  cheek(drawing, { centerX: 38, centerY: -346, radiusX: 11, radiusY: 7 });
}

function snowmanHat(drawing: Drawing): void {
  drawing.shape(rectangle(hatCrown, 0.08), {
    fill: Color.DARK,
    shades: [{ fill: Color.DARK_SHADE, path: rightShade(hatCrown, 0.3) }],
  });
  drawing.shape(rectangle(hatBand, 0.1), {
    colorWidth: 6,
    fill: Color.RED,
    lineWidth: 5,
    shades: [{ fill: Color.RED_SHADE, path: rightShade(hatBand, 0.3) }],
  });
  drawing.shape(ellipse(0, -410, 80, 14), { colorWidth: 6, fill: Color.DARK, lineWidth: 5 });
  holly(drawing, { centerX: 28, centerY: -436, size: 0.5 });
}

function snowmanScarf(drawing: Drawing, scarf: string, scarfShade: string): void {
  drawing.shape('M-62 -318C-40 -298 40 -298 62 -318L66 -296C40 -278 -40 -278 -66 -296Z', {
    fill: scarf,
    shades: [{ fill: scarfShade, path: 'M20 -330L80 -330L80 -270L20 -270Z' }],
  });
  drawing.shape('M24 -300L50 -230L76 -238L56 -300Z', { colorWidth: 6, fill: scarf, lineWidth: 5 });
  for (const stripeY of [-286, -264, -244] as const) {
    drawing.line(
      svgPath`M${fixed(30 + (stripeY + 300) * 0.37)} ${stripeY}L${fixed(56 + (stripeY + 300) * 0.3)} ${stripeY - 4}`,
      { color: Color.WHITE, colorWidth: 5, lineWidth: 3.5 },
    );
  }
  drawing.line('M50 -230L46 -216M62 -233L62 -218M74 -237L78 -224', {
    colorWidth: 4,
    lineWidth: 3.5,
  });
}

export type SnowmanOptions = {
  baseY: number;
  centerX: number;
  hasHat?: boolean;
  isWaving?: boolean;
  scarf?: string;
  scarfShade?: string;
  size?: number;
};
