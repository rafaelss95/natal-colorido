import type { Drawing } from '#drawing/kit/drawing.ts';
import type { Point } from '#drawing/kit/path.ts';
import type { CircleSpot } from '#drawing/parts/shapes.ts';
import { Color } from '#drawing/kit/color.ts';
import { cycleItem, itemAt, pairs } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, fixed, lens, radiansToDegrees } from '#drawing/kit/path.ts';
import { PythonRandom } from '#drawing/kit/python-random.ts';
import { disc, rectangle, rightShade } from '#drawing/parts/shapes.ts';

const lightColors = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
  { fill: Color.BLUE, shade: Color.BLUE_SHADE },
  { fill: Color.GREEN_LIGHT, shade: Color.GREEN },
  { fill: Color.PURPLE, shade: Color.PURPLE_SHADE },
] as const;
const wreathBerries = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
] as const;

export function bell(drawing: Drawing, options: BellOptions): void {
  const fill = options.fill ?? Color.GOLD;
  const shade = options.shade ?? Color.GOLD_SHADE;
  const placement = {
    left: options.centerX,
    rotation: options.angle ?? 0,
    scale: options.size,
    top: options.centerY,
  };
  drawing.group(placement, () => {
    drawing.shape(
      'M-14 -70C-14 -80 14 -80 14 -70C40 -62 50 -30 52 0C54 18 64 26 70 34L-70 34C-64 26 -54 18 -52 0C-50 -30 -40 -62 -14 -70Z',
      { fill, shades: [{ fill: shade, path: 'M10 -90L90 -90L90 40L10 40Z' }] },
    );
    drawing.shape(circle(0, 42, 13), {
      colorWidth: 5,
      fill,
      lineWidth: 4.5,
      shades: [{ fill: shade, path: circle(4, 46, 12) }],
    });
    drawing.shape('M-70 34L70 34', { colorWidth: 5, fill: Color.NONE, lineWidth: 4.5 });
    drawing.line('M-44 6Q0 18 44 6', { color: shade, colorWidth: 5, lineWidth: 4 });
  });
}

export function candle(drawing: Drawing, options: CandleOptions): void {
  const { baseY, centerX, fill, height, shade } = options;
  const width = options.width ?? 34;
  const frame = { height, left: centerX - width / 2, top: baseY - height, width };
  drawing.shape(rectangle(frame, 0.1), {
    colorWidth: 6,
    fill,
    lineWidth: 5,
    shades: [{ fill: shade, path: rightShade(frame, 0.35) }],
  });
  const top = baseY - height;
  drawing.line(
    svgPath`M${centerX - width / 2} ${top + 6}Q${centerX - width / 4} ${top + 26} ${centerX - width / 8} ${top + 8}Q${centerX + width / 8} ${top + 18} ${centerX + width / 2} ${top + 6}`,
    { color: shade, colorWidth: 5, lineWidth: 4 },
  );
  drawing.line(svgPath`M${centerX} ${top}L${centerX} ${top - 10}`, {
    colorWidth: 5,
    lineWidth: 4.5,
  });
  drawing.shape(
    svgPath`M${centerX} ${top - 52}C${centerX + 14} ${top - 32} ${centerX + 14} ${top - 12} ${centerX} ${top - 12}C${centerX - 14} ${top - 12} ${centerX - 14} ${top - 32} ${centerX} ${top - 52}Z`,
    {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.ORANGE,
          path: svgPath`M${centerX - 20} ${top - 30}L${centerX + 20} ${top - 30}L${centerX + 20} ${top}L${centerX - 20} ${top}Z`,
        },
      ],
    },
  );
}

export function candyCane(drawing: Drawing, options: CandyCaneOptions): void {
  const { bottom, left, top } = options;
  const thickness = options.thickness ?? 16;
  const direction = options.isFlipped === true ? -1 : 1;
  const sweep = direction > 0 ? 1 : 0;
  drawing.tube(
    svgPath`M${left} ${bottom}L${left} ${top + 22}A22 22 0 0 ${sweep} ${left + 44 * direction} ${top + 22}L${left + 44 * direction} ${top + 34}`,
    { fill: Color.WHITE, innerWidth: thickness },
  );
  for (let stripeY = Math.trunc(top + 30); stripeY < Math.trunc(bottom - 6); stripeY += 20) {
    drawing.line(
      svgPath`M${left - thickness / 2 + 1} ${stripeY + 7}L${left + thickness / 2 - 1} ${stripeY - 5}`,
      { color: Color.RED, colorWidth: 6, lineWidth: 3.5 },
    );
  }
  drawing.line(
    svgPath`M${left + 6 * direction} ${top + 6}L${left + 14 * direction} ${top + 1}M${left + 30 * direction} ${top + 4}L${left + 36 * direction} ${top + 12}`,
    { color: Color.RED, colorWidth: 6, lineWidth: 3.5 },
  );
}

export function stringLights(drawing: Drawing, options: StringLightsOptions): void {
  const { points } = options;
  const spacing = options.spacing ?? 56;
  const [firstX, firstY] = itemAt(points, 0);
  let path = `M${fixed(firstX)} ${fixed(firstY)}`;
  for (const [[startX, startY], [endX, endY]] of pairs(points)) {
    path += `Q${fixed((startX + endX) / 2)} ${fixed(Math.max(startY, endY) + 36)} ${fixed(endX)} ${fixed(endY)}`;
  }
  drawing.line(path, { color: Color.GREEN_SHADE, colorWidth: 5, lineWidth: 4.5 });
  const generator = new PythonRandom(options.seed ?? 3);
  let colorIndex = 0;
  for (const [[startX, startY], [endX, endY]] of pairs(points)) {
    const count = Math.max(2, Math.trunc(Math.hypot(endX - startX, endY - startY) / spacing));
    for (let step = 1; step < count; step += 1) {
      const share = step / count;
      const middleX = (startX + endX) / 2;
      const middleY = Math.max(startY, endY) + 36;
      const bulbX =
        (1 - share) ** 2 * startX + 2 * (1 - share) * share * middleX + share * share * endX;
      const bulbY =
        (1 - share) ** 2 * startY + 2 * (1 - share) * share * middleY + share * share * endY;
      const colors = cycleItem(lightColors, colorIndex);
      colorIndex += 1;
      const angle = generator.uniform(-20, 20);
      drawing.group({ left: bulbX, rotation: angle, top: bulbY }, () => {
        drawing.shape(rectangle({ height: 10, left: -6, top: -2, width: 12 }, 0.2), {
          colorWidth: 4,
          fill: Color.GRAY_DARK,
          lineWidth: 3.5,
        });
        drawing.shape('M0 8C14 12 12 34 0 38C-12 34 -14 12 0 8Z', {
          colorWidth: 4.5,
          fill: colors.fill,
          lineWidth: 4,
          shades: [{ fill: colors.shade, path: 'M2 0L20 0L20 44L2 44Z' }],
        });
      });
    }
  }
}

export function wreath(drawing: Drawing, options: WreathOptions): void {
  const { centerX, centerY, radius } = options;
  const inner = fixed(radius * 0.55);
  const innerLeft = fixed(centerX - radius * 0.55);
  const innerRight = fixed(centerX + radius * 0.55);
  const ring = svgPath`M${centerX - radius} ${centerY}A${radius} ${radius} 0 1 0 ${centerX + radius} ${centerY}A${radius} ${radius} 0 1 0 ${centerX - radius} ${centerY}ZM${innerLeft} ${centerY}A${inner} ${inner} 0 1 1 ${innerRight} ${centerY}A${inner} ${inner} 0 1 1 ${innerLeft} ${centerY}Z`;
  const shadeTop = fixed(centerY + radius * 0.2);
  drawing.shape(ring, {
    fill: Color.GREEN,
    shades: [
      {
        fill: Color.GREEN_SHADE,
        path: svgPath`M${centerX - radius} ${shadeTop}L${centerX + radius} ${shadeTop}L${centerX + radius} ${centerY + radius}L${centerX - radius} ${centerY + radius}Z`,
      },
    ],
  });
  for (let index = 0; index < 16; index += 1) {
    const angle = (index * 2 * Math.PI) / 16;
    const { path } = lens({
      angle: radiansToDegrees(angle) + 70,
      centerX: centerX + radius * 0.78 * Math.cos(angle),
      centerY: centerY + radius * 0.78 * Math.sin(angle),
      length: radius * 0.42,
      width: radius * 0.1,
    });
    drawing.shape(path, { colorWidth: 4, fill: Color.GREEN_LIGHT, lineWidth: 3.5 });
  }
  for (let index = 0; index < 8; index += 1) {
    const angle = (index * 2 * Math.PI) / 8 + 0.3;
    const colors = cycleItem(wreathBerries, index);
    disc(drawing, {
      centerX: centerX + radius * 0.78 * Math.cos(angle),
      centerY: centerY + radius * 0.78 * Math.sin(angle),
      colorWidth: 4.5,
      fill: colors.fill,
      lineWidth: 4,
      radius: radius * 0.09,
      shade: colors.shade,
    });
  }
  if (options.hasBow !== false) {
    wreathBow(drawing, options);
  }
}

function wreathBow(drawing: Drawing, { centerX, centerY, radius }: CircleSpot): void {
  const bowY = centerY + radius * 0.8;
  for (const side of [-1, 1] as const) {
    drawing.shape(
      svgPath`M${centerX} ${bowY}C${fixed(centerX + side * radius * 0.5)} ${fixed(bowY - radius * 0.4)} ${fixed(centerX + side * radius * 0.6)} ${fixed(bowY + radius * 0.2)} ${centerX} ${bowY}Z`,
      {
        colorWidth: 5,
        fill: Color.RED,
        lineWidth: 4.5,
        shades: [
          {
            fill: Color.RED_SHADE,
            path: svgPath`M${centerX} ${bowY}L${fixed(centerX + side * radius)} ${bowY}L${fixed(centerX + side * radius)} ${bowY + radius}L${centerX} ${bowY + radius}Z`,
          },
        ],
      },
    );
    drawing.shape(
      svgPath`M${centerX - side * 4} ${bowY + 4}L${fixed(centerX + side * radius * 0.22)} ${fixed(bowY + radius * 0.5)}L${fixed(centerX + side * radius * 0.32)} ${fixed(bowY + radius * 0.42)}L${centerX + side * 8} ${bowY}Z`,
      { colorWidth: 5, fill: Color.RED, lineWidth: 4.5 },
    );
  }
  drawing.shape(circle(centerX, bowY, radius * 0.1), {
    colorWidth: 5,
    fill: Color.RED,
    lineWidth: 4.5,
  });
}

export type BellOptions = {
  angle?: number;
  centerX: number;
  centerY: number;
  fill?: string;
  shade?: string;
  size: number;
};

export type CandleOptions = {
  baseY: number;
  centerX: number;
  fill: string;
  height: number;
  shade: string;
  width?: number;
};

export type CandyCaneOptions = {
  bottom: number;
  isFlipped?: boolean;
  left: number;
  thickness?: number;
  top: number;
};

export type StringLightsOptions = { points: ReadonlyArray<Point>; seed?: number; spacing?: number };

export type WreathOptions = { centerX: number; centerY: number; hasBow?: boolean; radius: number };
