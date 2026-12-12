import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, lens } from '#drawing/kit/path.ts';
import { cheek, cuteEye, smile } from '#drawing/parts/face.ts';

const bunnyEars = [
  { angle: -12, centerX: -22 },
  { angle: 14, centerX: 22 },
] as const;
const owlChestMarks = [
  [0, -1],
  [0, 0],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
  [2, -1],
  [2, 0],
  [2, 1],
] as const;

export function bird(drawing: Drawing, options: BirdOptions): void {
  const fill = options.fill ?? Color.RED;
  const shade = options.shade ?? Color.RED_SHADE;
  const placement = {
    isFlipped: options.isFlipped ?? false,
    left: options.centerX,
    scale: options.size ?? 1,
    top: options.centerY,
  };
  drawing.group(placement, () => {
    drawing.shape('M-40 10L-86 30L-80 4L-38 -6Z', { colorWidth: 5, fill: shade, lineWidth: 4.5 });
    if (options.hasCrest !== false) {
      drawing.shape('M4 -30L16 -66L30 -30Z', { colorWidth: 5, fill, lineWidth: 4.5 });
    }
    drawing.shape(ellipse(0, 0, 50, 40), {
      fill,
      shades: [{ fill: shade, path: ellipse(10, 10, 48, 38) }],
    });
    drawing.shape('M-30 -6C-10 -26 20 -14 22 12C0 20 -20 14 -30 -6Z', {
      colorWidth: 5,
      fill: fill === shade ? fill : shade,
      lineWidth: 4.5,
    });
    drawing.shape('M38 -12L62 -4L38 4Z', { colorWidth: 4.5, fill: Color.ORANGE, lineWidth: 4 });
    cuteEye(drawing, { centerX: 22, centerY: -14, radiusX: 6, radiusY: 8 });
    drawing.line('M-4 38L-8 54M10 38L12 54', {
      color: Color.ORANGE_SHADE,
      colorWidth: 5,
      lineWidth: 4.5,
    });
  });
}

export function bunny(drawing: Drawing, options: CreatureOptions): void {
  const fill = options.fill ?? Color.WHITE;
  const shade = options.shade ?? Color.SNOW_SHADE;
  drawing.group(groupPlacement(options), () => {
    drawing.shape(circle(66, -40, 18), { colorWidth: 5, fill, lineWidth: 4.5 });
    drawing.shape(ellipse(0, -62, 64, 62), {
      fill,
      shades: [{ fill: shade, path: ellipse(16, -54, 60, 58) }],
    });
    for (const footX of [-30, 30] as const) {
      drawing.shape(ellipse(footX, -6, 26, 14), { colorWidth: 5, fill, lineWidth: 4.5 });
    }
    for (const { angle, centerX } of bunnyEars) {
      const ear = lens({ angle: angle - 90, centerX, centerY: -200, length: 110, width: 22 });
      drawing.shape(ear.path, { colorWidth: 6, fill, lineWidth: 5 });
      const inner = lens({ angle: angle - 90, centerX, centerY: -196, length: 80, width: 10 });
      drawing.shape(inner.path, { colorWidth: 4, fill: Color.PINK, lineWidth: 3.5 });
    }
    drawing.shape(circle(0, -140, 52), {
      fill,
      shades: [{ fill: shade, path: circle(12, -132, 48) }],
    });
    cuteEye(drawing, { centerX: -20, centerY: -146, radiusX: 7, radiusY: 10 });
    cuteEye(drawing, { centerX: 20, centerY: -146, radiusX: 7, radiusY: 10 });
    drawing.shape('M-7 -128L7 -128L0 -120Z', { colorWidth: 3.5, fill: Color.PINK, lineWidth: 3 });
    drawing.line('M0 -120L0 -112M0 -112Q-8 -104 -14 -110M0 -112Q8 -104 14 -110', {
      colorWidth: 4,
      lineWidth: 3.5,
    });
    drawing.line('M-16 -124L-46 -128M-16 -120L-44 -114M16 -124L46 -128M16 -120L44 -114', {
      colorWidth: 2.5,
      lineWidth: 2.5,
    });
    cheek(drawing, { centerX: -32, centerY: -126, radiusX: 9, radiusY: 6 });
    cheek(drawing, { centerX: 32, centerY: -126, radiusX: 9, radiusY: 6 });
  });
}

export function fox(drawing: Drawing, options: FoxOptions): void {
  const scarf = options.scarf ?? Color.GREEN;
  const scarfShade = options.scarfShade ?? Color.GREEN_SHADE;
  drawing.group(groupPlacement(options), () => {
    foxBody(drawing);
    foxHead(drawing);
    drawing.shape('M-70 -176C-40 -158 40 -158 70 -176L74 -152C40 -134 -40 -134 -74 -152Z', {
      colorWidth: 6,
      fill: scarf,
      lineWidth: 5,
    });
    drawing.shape('M-30 -150L-50 -84L-24 -78L-10 -150Z', {
      colorWidth: 6,
      fill: scarf,
      lineWidth: 5,
      shades: [{ fill: scarfShade, path: 'M-60 -150L-30 -150L-30 -70L-60 -70Z' }],
    });
  });
}

export function owl(drawing: Drawing, options: OwlOptions): void {
  const fill = options.fill ?? Color.BROWN;
  const shade = options.shade ?? Color.BROWN_SHADE;
  drawing.group(groupPlacement(options), () => {
    drawing.shape('M-60 -250L-80 -300L-30 -262Z', { colorWidth: 6, fill, lineWidth: 5 });
    drawing.shape('M60 -250L80 -300L30 -262Z', { colorWidth: 6, fill, lineWidth: 5 });
    drawing.shape(
      'M-80 -100C-90 -200 -60 -260 0 -260C60 -260 90 -200 80 -100C76 -40 40 0 0 0C-40 0 -76 -40 -80 -100Z',
      { fill, shades: [{ fill: shade, path: 'M30 -270L100 -270L100 10L30 10Z' }] },
    );
    drawing.shape(
      'M-44 -120C-50 -60 -20 -16 0 -16C20 -16 50 -60 44 -120C30 -140 -30 -140 -44 -120Z',
      { colorWidth: 6, fill: options.belly ?? Color.TAN, lineWidth: 5 },
    );
    for (const [row, column] of owlChestMarks) {
      const markX = column * 20 + (row % 2 === 1 ? 10 : 0);
      const markY = -110 + row * 24;
      if (Math.abs(markX) >= 34) {
        continue;
      }
      drawing.line(svgPath`M${markX - 8} ${markY}Q${markX} ${markY + 10} ${markX + 8} ${markY}`, {
        color: shade,
        colorWidth: 4,
        lineWidth: 3.5,
      });
    }
    owlFace(drawing, shade);
  });
}

function foxBody(drawing: Drawing): void {
  drawing.shape(
    'M60 -20C150 -10 190 -90 160 -170C150 -200 120 -210 110 -190C130 -140 120 -80 50 -70Z',
    {
      fill: Color.ORANGE,
      shades: [{ fill: Color.ORANGE_SHADE, path: 'M100 -230L220 -230L220 0L100 0Z' }],
    },
  );
  drawing.shape(
    'M160 -170C150 -200 120 -210 110 -190C116 -176 124 -170 140 -168C150 -166 156 -168 160 -170Z',
    { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
  );
  drawing.shape(ellipse(0, -90, 80, 92), {
    fill: Color.ORANGE,
    shades: [{ fill: Color.ORANGE_SHADE, path: ellipse(20, -80, 76, 88) }],
  });
  drawing.shape('M-40 -150C-30 -60 30 -60 40 -150C20 -130 -20 -130 -40 -150Z', {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  for (const pawX of [-34, 34] as const) {
    drawing.shape(ellipse(pawX, -10, 26, 16), { colorWidth: 5, fill: Color.DARK, lineWidth: 4.5 });
  }
}

function foxHead(drawing: Drawing): void {
  for (const side of [-1, 1] as const) {
    drawing.shape(svgPath`M${side * 30} -300L${side * 74} -370L${side * 84} -280Z`, {
      colorWidth: 6,
      fill: Color.ORANGE,
      lineWidth: 5,
    });
    drawing.shape(svgPath`M${side * 44} -300L${side * 72} -350L${side * 76} -290Z`, {
      colorWidth: 4,
      fill: Color.DARK,
      lineWidth: 3.5,
    });
  }
  drawing.shape(
    'M-90 -250C-90 -310 -40 -330 0 -330C40 -330 90 -310 90 -250C90 -210 40 -180 0 -176C-40 -180 -90 -210 -90 -250Z',
    {
      fill: Color.ORANGE,
      shades: [{ fill: Color.ORANGE_SHADE, path: 'M30 -340L110 -340L110 -170L30 -170Z' }],
    },
  );
  drawing.shape(
    'M-90 -250C-70 -236 -30 -230 0 -210C30 -230 70 -236 90 -250C80 -200 40 -176 0 -174C-40 -176 -80 -200 -90 -250Z',
    { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 },
  );
  drawing.shape(ellipse(0, -212, 14, 10), { colorWidth: 4, fill: Color.DARK, lineWidth: 3.5 });
  smile(drawing, { centerX: 0, centerY: -196, depth: 6, halfWidth: 10, strokeWidth: 4 });
  cuteEye(drawing, { centerX: -34, centerY: -262, radiusX: 9, radiusY: 12 });
  cuteEye(drawing, { centerX: 34, centerY: -262, radiusX: 9, radiusY: 12 });
  cheek(drawing, { centerX: -56, centerY: -222, radiusX: 11, radiusY: 7 });
  cheek(drawing, { centerX: 56, centerY: -222, radiusX: 11, radiusY: 7 });
}

function groupPlacement(options: CreaturePlacement): GroupPlacementOf {
  return {
    isFlipped: options.isFlipped ?? false,
    left: options.centerX,
    scale: options.size ?? 1,
    top: options.baseY,
  };
}

function owlFace(drawing: Drawing, shade: string): void {
  for (const side of [-1, 1] as const) {
    drawing.shape(
      svgPath`M${side * 76} -170C${side * 100} -130 ${side * 96} -60 ${side * 60} -40C${side * 66} -80 ${side * 64} -130 ${side * 76} -170Z`,
      { colorWidth: 6, fill: shade, lineWidth: 5 },
    );
    drawing.shape(circle(side * 36, -196, 34), { colorWidth: 6, fill: Color.WHITE, lineWidth: 5 });
    cuteEye(drawing, { centerX: side * 36, centerY: -194, radiusX: 15, radiusY: 18 });
  }
  drawing.shape('M-12 -172L12 -172L0 -150Z', { colorWidth: 5, fill: Color.ORANGE, lineWidth: 4.5 });
  for (const footX of [-24, 24] as const) {
    drawing.line(
      svgPath`M${footX - 12} 2L${footX - 12} 12M${footX} 2L${footX} 14M${footX + 12} 2L${footX + 12} 12`,
      { color: Color.ORANGE_SHADE, colorWidth: 6, lineWidth: 5 },
    );
  }
}

export type BirdOptions = {
  centerX: number;
  centerY: number;
  fill?: string;
  hasCrest?: boolean;
  isFlipped?: boolean;
  shade?: string;
  size?: number;
};

export type CreatureOptions = CreaturePlacement & CreatureStyle;

export type CreaturePlacement = {
  baseY: number;
  centerX: number;
  isFlipped?: boolean;
  size?: number;
};

type CreatureStyle = { fill?: string; shade?: string };

export type FoxOptions = CreaturePlacement & FoxStyle;

type FoxStyle = { scarf?: string; scarfShade?: string };

type GroupPlacementOf = { isFlipped: boolean; left: number; scale: number; top: number };

export type OwlOptions = CreatureOptions & OwlStyle;

type OwlStyle = { belly?: string };
