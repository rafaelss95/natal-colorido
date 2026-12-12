import type { Drawing } from '#drawing/kit/drawing.ts';
import type { CircleSpot } from '#drawing/parts/shapes.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, degreesToRadians, fixed, roundedPolygon } from '#drawing/kit/path.ts';
import { Version } from '#drawing/kit/version.ts';

const sugarSpecks = [
  [-0.35, -0.05],
  [0.25, -0.3],
  [0.05, 0.25],
] as const;

export function gumdrop(drawing: Drawing, options: GumdropOptions): void {
  const { centerX, centerY, radius } = options;
  const path = `M${fixed(centerX - radius)} ${fixed(centerY + radius * 0.55)}C${fixed(centerX - radius)} ${fixed(centerY - radius * 0.9)} ${fixed(centerX + radius)} ${fixed(centerY - radius * 0.9)} ${fixed(centerX + radius)} ${fixed(centerY + radius * 0.55)}Z`;
  const shadeLeft = fixed(centerX + radius * 0.2);
  const shadeRight = fixed(centerX + radius + 4);
  drawing.shape(path, {
    colorWidth: 5,
    fill: options.fill,
    lineWidth: 4.5,
    shades: [
      {
        fill: options.shade,
        path: svgPath`M${shadeLeft} ${centerY - radius}L${shadeRight} ${centerY - radius}L${shadeRight} ${centerY + radius}L${shadeLeft} ${centerY + radius}Z`,
      },
    ],
  });
  for (const [shareX, shareY] of sugarSpecks) {
    drawing.paint(circle(centerX + radius * shareX, centerY + radius * shareY, 1.8), {
      fill: Color.WHITE,
      opacity: '0.9',
    });
  }
}

export function lollipop(drawing: Drawing, options: LollipopOptions): void {
  const { centerX, centerY, radius } = options;
  drawing.tube(svgPath`M${centerX} ${centerY + radius - 4}L${centerX} ${options.stickBottom}`, {
    fill: Color.WHITE,
    innerWidth: 10,
    lineFill: Color.WHITE,
  });
  drawing.shape(circle(centerX, centerY, radius), {
    fill: options.fill,
    shades: [
      { fill: options.shade, path: circle(centerX + radius * 0.2, centerY + radius * 0.2, radius) },
    ],
  });
  let spiral = svgPath`M${centerX} ${centerY}`;
  for (let index = 1; index <= 60; index += 1) {
    const share = index / 60;
    const angle = share * 2.6 * 2 * Math.PI;
    const distance = share * (radius - 6);
    spiral += `L${fixed(centerX + distance * Math.cos(angle))} ${fixed(centerY + distance * Math.sin(angle))}`;
  }
  drawing.line(spiral, { color: Color.WHITE, colorWidth: 9, lineWidth: 4.5 });
  drawing.line(spiral, { colorWidth: 4, lineWidth: 0.1, only: Version.COLOR });
  drawing.shape(
    roundedPolygon(
      [
        [centerX - 6, centerY + radius - 2],
        [centerX + 6, centerY + radius - 2],
        [centerX + 6, centerY + radius + 8],
        [centerX - 6, centerY + radius + 8],
      ],
      0.3,
    ),
    { colorWidth: 4.5, fill: Color.WHITE, lineWidth: 4 },
  );
}

export function peppermint(drawing: Drawing, { centerX, centerY, radius }: CircleSpot): void {
  drawing.shape(circle(centerX, centerY, radius), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
    shades: [{ fill: Color.ICING_SHADE, path: circle(centerX + 4, centerY + 4, radius) }],
  });
  const inner = radius * 0.18;
  const outer = radius - 5;
  for (let index = 0; index < 6; index += 1) {
    const start = degreesToRadians(index * 60);
    const end = degreesToRadians(index * 60 + 30);
    const path = [
      `M${fixed(centerX + inner * Math.cos(start))} ${fixed(centerY + inner * Math.sin(start))}`,
      `L${fixed(centerX + outer * Math.cos(start))} ${fixed(centerY + outer * Math.sin(start))}`,
      svgPath`A${outer} ${outer} 0 0 1 ${fixed(centerX + outer * Math.cos(end))} ${fixed(centerY + outer * Math.sin(end))}`,
      `L${fixed(centerX + inner * Math.cos(end))} ${fixed(centerY + inner * Math.sin(end))}Z`,
    ].join('');
    drawing.shape(path, { fill: Color.RED, lineFill: Color.WHITE, lineWidth: 3, stroke: null });
    drawing.line(path, { colorWidth: 0.1, lineWidth: 3, only: Version.LINE });
  }
}

export type GumdropOptions = CircleSpot & GumdropStyle;

type GumdropStyle = { fill: string; shade: string };

export type LollipopOptions = CircleSpot & LollipopStyle;

type LollipopStyle = { fill: string; shade: string; stickBottom: number };
