import type { Drawing } from '#drawing/kit/drawing';
import type { CreaturePlacement } from '#drawing/parts/animals';
import { Color } from '#drawing/kit/color';
import { circle, ellipse, ellipsePoints, scallopsAlong } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { groupPlacement } from '#drawing/parts/animals';
import { cheek, cuteEye } from '#drawing/parts/face';
import { disc, rectangle } from '#drawing/parts/shapes';

export function kitten(drawing: Drawing, options: CreaturePlacement): void {
  drawing.group(groupPlacement(options), () => {
    drawing.tube('M50 -30C120 -30 120 -110 80 -130', { fill: Color.ORANGE, innerWidth: 16 });
    drawing.shape(ellipse(0, -70, 66, 72), {
      fill: Color.ORANGE,
      shades: [{ fill: Color.ORANGE_SHADE, path: ellipse(16, -60, 62, 68) }],
    });
    drawing.shape(ellipse(0, -60, 34, 46), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
    for (const pawX of [-30, 30] as const) {
      drawing.shape(ellipse(pawX, -8, 24, 14), {
        colorWidth: 5,
        fill: Color.WHITE,
        lineWidth: 4.5,
      });
    }
    for (const side of [-1, 1] as const) {
      drawing.shape(svgPath`M${side * 20} -250L${side * 70} -290L${side * 70} -220Z`, {
        colorWidth: 6,
        fill: Color.ORANGE,
        lineWidth: 5,
      });
      drawing.shape(svgPath`M${side * 34} -246L${side * 62} -270L${side * 62} -232Z`, {
        colorWidth: 4,
        fill: Color.PINK,
        lineWidth: 3.5,
      });
    }
    drawing.shape(ellipse(0, -196, 76, 66), {
      fill: Color.ORANGE,
      shades: [{ fill: Color.ORANGE_SHADE, path: ellipse(16, -186, 72, 62) }],
    });
    for (const stripeX of [-20, 0, 20] as const) {
      drawing.line(svgPath`M${stripeX} -258L${stripeX} -238`, {
        color: Color.ORANGE_SHADE,
        colorWidth: 5,
        lineWidth: 4,
      });
    }
    kittenFace(drawing);
  });
}

function kittenFace(drawing: Drawing): void {
  drawing.shape('M-8 -186L8 -186L0 -176Z', { colorWidth: 3.5, fill: Color.PINK, lineWidth: 3 });
  drawing.line('M0 -176L0 -168M0 -168Q-8 -160 -14 -166M0 -168Q8 -160 14 -166', {
    colorWidth: 4,
    lineWidth: 3.5,
  });
  drawing.line('M-20 -180L-60 -186M-20 -174L-58 -166M20 -180L60 -186M20 -174L58 -166', {
    colorWidth: 2.5,
    lineWidth: 2.5,
  });
  cuteEye(drawing, { centerX: -28, centerY: -204, radiusX: 10, radiusY: 13 });
  cuteEye(drawing, { centerX: 28, centerY: -204, radiusX: 10, radiusY: 13 });
  cheek(drawing, { centerX: -46, centerY: -176, radiusX: 10, radiusY: 6 });
  cheek(drawing, { centerX: 46, centerY: -176, radiusX: 10, radiusY: 6 });
}

export function puppy(drawing: Drawing, options: CreaturePlacement): void {
  drawing.group(groupPlacement(options), () => {
    drawing.tube('M60 -50C110 -60 120 -110 100 -130', { fill: Color.TAN, innerWidth: 18 });
    drawing.shape(ellipse(0, -80, 76, 82), {
      fill: Color.TAN,
      shades: [{ fill: Color.TAN_SHADE, path: ellipse(18, -70, 72, 78) }],
    });
    drawing.shape(ellipse(30, -110, 26, 20), {
      colorWidth: 5,
      fill: Color.FUR_BROWN,
      lineWidth: 4.5,
    });
    for (const pawX of [-34, 34] as const) {
      drawing.shape(ellipse(pawX, -12, 28, 18), { colorWidth: 5, fill: Color.TAN, lineWidth: 4.5 });
    }
    drawing.shape('M-70 -150C-30 -138 30 -138 70 -150L72 -128C30 -116 -30 -116 -72 -128Z', {
      colorWidth: 6,
      fill: Color.RED,
      lineWidth: 5,
    });
    disc(drawing, {
      centerX: 0,
      centerY: -116,
      colorWidth: 4.5,
      fill: Color.GOLD,
      lineWidth: 4,
      radius: 14,
      shade: Color.GOLD_SHADE,
    });
    for (const side of [-1, 1] as const) {
      drawing.shape(
        svgPath`M${side * 60} -290C${side * 120} -290 ${side * 120} -200 ${side * 90} -170C${side * 76} -160 ${side * 60} -190 ${side * 60} -230Z`,
        { colorWidth: 6, fill: Color.FUR_BROWN, lineWidth: 5 },
      );
    }
    drawing.shape(circle(0, -230, 82), {
      fill: Color.TAN,
      shades: [{ fill: Color.TAN_SHADE, path: circle(16, -220, 78) }],
    });
    puppyFace(drawing);
    puppyHat(drawing);
  });
}

export function teddy(drawing: Drawing, options: TeddyOptions): void {
  const fur = options.fur ?? Color.FUR_BROWN;
  const furShade = options.furShade ?? Color.FUR_BROWN_SHADE;
  const muzzle = options.muzzle ?? Color.TAN;
  drawing.group(groupPlacement(options), () => {
    for (const earX of [-70, 70] as const) {
      drawing.shape(circle(earX, -300, 34), {
        colorWidth: 6,
        fill: fur,
        lineWidth: 5,
        shades: [{ fill: furShade, path: circle(earX + 8, -292, 32) }],
      });
      drawing.shape(circle(earX, -300, 17), { colorWidth: 5, fill: muzzle, lineWidth: 4.5 });
    }
    drawing.shape(ellipse(0, -110, 96, 106), {
      fill: fur,
      shades: [{ fill: furShade, path: ellipse(22, -96, 92, 100) }],
    });
    drawing.shape(ellipse(0, -96, 56, 66), { colorWidth: 6, fill: muzzle, lineWidth: 5 });
    teddyLimbs(drawing, { fur, furShade, muzzle });
    teddyHead(drawing, { fur, furShade, muzzle });
    drawing.shape('M-76 -178C-40 -158 40 -158 76 -178L80 -152C40 -132 -40 -132 -80 -152Z', {
      colorWidth: 6,
      fill: options.scarf ?? Color.RED,
      lineWidth: 5,
    });
    drawing.shape('M30 -150L50 -84L76 -92L58 -150Z', {
      colorWidth: 6,
      fill: options.scarf ?? Color.RED,
      lineWidth: 5,
    });
  });
}

function teddyLimbs(drawing: Drawing, { fur, furShade, muzzle }: TeddyColors): void {
  for (const armX of [-80, 80] as const) {
    drawing.shape(ellipse(armX, -150, 30, 44), {
      colorWidth: 6,
      fill: fur,
      lineWidth: 5,
      shades: [{ fill: furShade, path: ellipse(armX + 6, -144, 28, 42) }],
    });
  }
  for (const footX of [-54, 54] as const) {
    drawing.shape(ellipse(footX, -22, 42, 30), {
      colorWidth: 6,
      fill: fur,
      lineWidth: 5,
      shades: [{ fill: furShade, path: ellipse(footX + 8, -16, 40, 28) }],
    });
    drawing.shape(ellipse(footX + (footX < 0 ? 6 : -6), -20, 22, 17), {
      colorWidth: 5,
      fill: muzzle,
      lineWidth: 4.5,
    });
  }
}

function puppyFace(drawing: Drawing): void {
  drawing.shape(ellipse(0, -196, 40, 30), { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 });
  drawing.shape(ellipse(0, -212, 15, 11), { colorWidth: 4, fill: Color.DARK, lineWidth: 3.5 });
  drawing.line('M0 -200L0 -190M-14 -186Q0 -176 14 -186', { colorWidth: 4.5, lineWidth: 4 });
  drawing.shape('M-6 -182L6 -182L6 -168C6 -160 -6 -160 -6 -168Z', {
    colorWidth: 4,
    fill: Color.PINK,
    lineWidth: 3.5,
  });
  cuteEye(drawing, { centerX: -30, centerY: -244, radiusX: 10, radiusY: 13 });
  cuteEye(drawing, { centerX: 30, centerY: -244, radiusX: 10, radiusY: 13 });
  cheek(drawing, { centerX: -52, centerY: -206, radiusX: 11, radiusY: 7 });
  cheek(drawing, { centerX: 52, centerY: -206, radiusX: 11, radiusY: 7 });
}

function puppyHat(drawing: Drawing): void {
  drawing.shape('M-70 -282C-60 -340 0 -360 40 -350C70 -344 90 -320 100 -296L80 -276Z', {
    fill: Color.RED,
    shades: [{ fill: Color.RED_SHADE, path: 'M30 -370L110 -370L110 -270L30 -270Z' }],
  });
  drawing.shape(rectangle({ height: 30, left: -80, top: -298, width: 170 }, 0.45), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  const pompomPoints = ellipsePoints({
    centerX: 104,
    centerY: -300,
    count: 7,
    radiusX: 20,
    radiusY: 18,
  });
  drawing.shape(scallopsAlong(pompomPoints, 7), {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
  });
}

function teddyHead(drawing: Drawing, { fur, furShade, muzzle }: TeddyColors): void {
  drawing.shape(circle(0, -250, 88), {
    fill: fur,
    shades: [{ fill: furShade, path: circle(18, -238, 84) }],
  });
  drawing.shape(ellipse(0, -214, 38, 30), { colorWidth: 6, fill: muzzle, lineWidth: 5 });
  drawing.shape(ellipse(0, -228, 14, 10), {
    fill: Color.OUTLINE,
    lineFill: Color.OUTLINE,
    stroke: null,
  });
  drawing.line('M0 -218L0 -206M-14 -200Q0 -190 14 -200', { colorWidth: 5, lineWidth: 4.5 });
  cuteEye(drawing, { centerX: -32, centerY: -262, radiusX: 9, radiusY: 12 });
  cuteEye(drawing, { centerX: 32, centerY: -262, radiusX: 9, radiusY: 12 });
  cheek(drawing, { centerX: -54, centerY: -226, radiusX: 13, radiusY: 8 });
  cheek(drawing, { centerX: 54, centerY: -226, radiusX: 13, radiusY: 8 });
}

type TeddyColors = { fur: string; furShade: string; muzzle: string };

export type TeddyOptions = CreaturePlacement & TeddyStyle;

type TeddyStyle = { fur?: string; furShade?: string; muzzle?: string; scarf?: string };
