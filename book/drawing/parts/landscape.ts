import type { Drawing } from '#drawing/kit/drawing';
import type { Point } from '#drawing/kit/path';
import { Color } from '#drawing/kit/color';
import { circle, fixed, polygon, roundedPolygon } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { holly } from '#drawing/parts/holly';
import { box, rectangle, rightShade } from '#drawing/parts/shapes';

export function fence(drawing: Drawing, options: FenceOptions): void {
  const { baseY, height, left, right } = options;
  const spacing = options.spacing ?? 56;
  const railTop = baseY - height * 0.75;
  const railBottom = baseY - height * 0.35;
  for (const railY of [railTop, railBottom]) {
    drawing.shape(
      rectangle({ height: 18, left: left - 10, top: railY - 9, width: right - left + 20 }, 0.3),
      {
        colorWidth: 5,
        fill: Color.WOOD,
        lineWidth: 4.5,
        shades: [
          {
            fill: Color.WOOD_SHADE,
            path: svgPath`M${left - 20} ${railY + 2}L${right + 20} ${railY + 2}L${right + 20} ${railY + 20}L${left - 20} ${railY + 20}Z`,
          },
        ],
      },
    );
  }
  for (let postX = left; postX <= right; postX += spacing) {
    picket(drawing, { baseY, centerX: postX, height });
  }
}

export function ground(drawing: Drawing, top: number): void {
  const path = svgPath`M-10 ${top}C80 ${top - 18} 170 ${top - 10} 250 ${top + 4}C340 ${top + 20} 420 ${top - 4} 500 ${top}C590 ${top + 6} 650 ${top - 12} 730 ${top - 2}L730 910L-10 910Z`;
  const shade = svgPath`M-10 ${top + 100}C120 ${top + 80} 260 ${top + 96} 380 ${top + 100}C500 ${top + 104} 620 ${top + 86} 730 ${top + 92}L730 910L-10 910Z`;
  snowfield(drawing, path, shade);
}

export function house(drawing: Drawing, options: HouseOptions): void {
  const { baseY, height, left, width } = options;
  if (options.hasChimney !== false) {
    houseChimney(drawing, options);
  }
  box(drawing, {
    amount: 0.02,
    fill: options.wall,
    height,
    left,
    shade: options.wallShade,
    top: baseY - height,
    width,
  });
  houseRoof(drawing, options);
  houseDoor(drawing, options);
  for (const windowLeft of [left + width * 0.08, left + width * 0.7]) {
    houseWindow(drawing, { left: windowLeft, top: baseY - height * 0.78, width: width * 0.22 });
  }
}

export function lampPost(drawing: Drawing, { baseY, centerX, height }: PostOptions): void {
  drawing.shape(rectangle({ height, left: centerX - 9, top: baseY - height, width: 18 }, 0.2), {
    colorWidth: 5,
    fill: Color.DARK,
    lineWidth: 4.5,
    shades: [
      {
        fill: Color.DARK_SHADE,
        path: rightShade({ height, left: centerX - 9, top: baseY - height, width: 18 }, 0.4),
      },
    ],
  });
  drawing.shape(rectangle({ height: 20, left: centerX - 22, top: baseY - 20, width: 44 }, 0.2), {
    colorWidth: 5,
    fill: Color.DARK,
    lineWidth: 4.5,
  });
  const top = baseY - height;
  drawing.shape(
    svgPath`M${centerX - 30} ${top - 10}L${centerX + 30} ${top - 10}L${centerX + 22} ${top - 74}L${centerX - 22} ${top - 74}Z`,
    {
      colorWidth: 5,
      fill: Color.WARM_LIGHT,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.GOLD_LIGHT,
          path: svgPath`M${centerX + 6} ${top - 80}L${centerX + 40} ${top - 80}L${centerX + 40} ${top}L${centerX + 6} ${top}Z`,
        },
      ],
    },
  );
  drawing.line(svgPath`M${centerX} ${top - 74}L${centerX} ${top - 10}`, {
    colorWidth: 4,
    lineWidth: 3.5,
  });
  lampHood(drawing, centerX, top);
}

function lampHood(drawing: Drawing, centerX: number, top: number): void {
  drawing.shape(
    svgPath`M${centerX - 38} ${top - 72}L${centerX + 38} ${top - 72}L${centerX} ${top - 100}Z`,
    { colorWidth: 5, fill: Color.DARK, lineWidth: 4.5 },
  );
  drawing.shape(rectangle({ height: 12, left: centerX - 34, top: top - 14, width: 68 }, 0.3), {
    colorWidth: 5,
    fill: Color.DARK,
    lineWidth: 4.5,
  });
  drawing.shape(
    svgPath`M${centerX - 42} ${top - 70}C${centerX - 40} ${top - 92} ${centerX + 40} ${top - 92} ${centerX + 42} ${top - 70}C${centerX + 20} ${top - 80} ${centerX - 20} ${top - 80} ${centerX - 42} ${top - 70}Z`,
    { colorWidth: 4.5, fill: Color.WHITE, lineWidth: 4 },
  );
  holly(drawing, { centerX, centerY: top + 18, size: 0.6 });
}

export function pine(drawing: Drawing, { baseY, centerX, height, width }: PinePlacement): void {
  for (let index = 0; index < 3; index += 1) {
    const top = baseY - height + index * height * 0.22;
    const bottom = baseY - height * 0.55 + index * height * 0.22;
    const half = width * (0.35 + index * 0.22);
    const tier = [
      [centerX, top],
      [centerX + half, bottom],
      [centerX - half, bottom],
    ] as const;
    drawing.shape(roundedPolygon(tier, 0.12), {
      colorWidth: 6,
      fill: Color.GREEN,
      lineWidth: 5,
      shades: [
        {
          fill: Color.GREEN_SHADE,
          path: polygon([
            [centerX, top - 10],
            [centerX + half + 10, bottom + 4],
            [centerX, bottom + 4],
          ]),
        },
      ],
    });
  }
  const trunk = [
    [centerX - 12, baseY - height * 0.11],
    [centerX + 12, baseY - height * 0.11],
    [centerX + 12, baseY],
    [centerX - 12, baseY],
  ] as const;
  drawing.shape(roundedPolygon(trunk, 0.1), { colorWidth: 6, fill: Color.BROWN, lineWidth: 5 });
}

export function snowfield(drawing: Drawing, path: string, shade: string): void {
  drawing.shape(path, {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
    shades: [{ fill: Color.SNOW_SHADE, path: shade }],
    stroke: Color.SNOW_EDGE,
  });
}

function houseChimney(drawing: Drawing, { baseY, height, left, width }: HouseOptions): void {
  drawing.shape(
    rectangle(
      {
        height: width * 0.4,
        left: left + width * 0.62,
        top: baseY - height - width * 0.5,
        width: width * 0.16,
      },
      0.05,
    ),
    { colorWidth: 5, fill: Color.BRICK, lineWidth: 4.5 },
  );
  drawing.shape(
    rectangle(
      {
        height: width * 0.08,
        left: left + width * 0.6,
        top: baseY - height - width * 0.54,
        width: width * 0.2,
      },
      0.3,
    ),
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5 },
  );
}

function houseDoor(drawing: Drawing, { baseY, door, height, left, width }: HouseOptions): void {
  const doorWidth = width * 0.26;
  const doorHeight = height * 0.5;
  const doorLeft = left + width * 0.37;
  const archY = fixed(baseY - doorHeight + doorWidth / 2);
  const archRadius = fixed(doorWidth / 2);
  drawing.shape(
    `M${fixed(doorLeft)} ${String(baseY)}L${fixed(doorLeft)} ${archY}A${archRadius} ${archRadius} 0 0 1 ${fixed(doorLeft + doorWidth)} ${archY}L${fixed(doorLeft + doorWidth)} ${String(baseY)}Z`,
    { colorWidth: 5, fill: door ?? Color.GREEN, lineWidth: 4.5 },
  );
  drawing.shape(circle(doorLeft + doorWidth * 0.78, baseY - doorHeight * 0.45, 4), {
    colorWidth: 3,
    fill: Color.GOLD,
    lineWidth: 3,
  });
  holly(drawing, {
    centerX: doorLeft + doorWidth / 2,
    centerY: baseY - doorHeight * 0.7,
    size: doorWidth / 160,
  });
}

function houseRoof(drawing: Drawing, options: HouseOptions): void {
  const { baseY, height, left, width } = options;
  const leftCorner: Point = [left - width * 0.1, baseY - height + 6];
  const apex: Point = [left + width / 2, baseY - height - width * 0.48];
  const rightCorner: Point = [left + width * 1.1, baseY - height + 6];
  const shadeLeft = fixed(left + width / 2);
  const shadeRight = fixed(left + width * 1.3);
  const shadeTop = fixed(baseY - height - width);
  const shadeBottom = fixed(baseY - height + 20);
  drawing.shape(roundedPolygon([leftCorner, apex, rightCorner], 0.05), {
    fill: options.roof ?? Color.RED,
    shades: [
      {
        fill: options.roofShade ?? Color.RED_SHADE,
        path: `M${shadeLeft} ${shadeTop}L${shadeRight} ${shadeTop}L${shadeRight} ${shadeBottom}L${shadeLeft} ${shadeBottom}Z`,
      },
    ],
  });
  drawing.shape(roofSnow(leftCorner, apex, rightCorner), {
    colorWidth: 5,
    fill: Color.WHITE,
    lineWidth: 4.5,
  });
}

function houseWindow(drawing: Drawing, { left, top, width }: WindowSpot): void {
  drawing.shape(rectangle({ height: width, left, top, width }, 0.06), {
    colorWidth: 5,
    fill: Color.WARM_LIGHT,
    lineWidth: 4.5,
    shades: [
      { fill: Color.GOLD_LIGHT, path: rightShade({ height: width, left, top, width }, 0.3) },
    ],
  });
  const middleX = fixed(left + width / 2);
  const middleY = fixed(top + width / 2);
  drawing.line(
    `M${middleX} ${fixed(top)}L${middleX} ${fixed(top + width)}M${fixed(left)} ${middleY}L${fixed(left + width)} ${middleY}`,
    { colorWidth: 5, lineWidth: 4.5 },
  );
  drawing.shape(
    rectangle({ height: 10, left: left - 6, top: top + width - 2, width: width + 12 }, 0.4),
    { colorWidth: 4.5, fill: Color.WHITE, lineWidth: 4 },
  );
}

function picket(drawing: Drawing, { baseY, centerX, height }: PostOptions): void {
  drawing.shape(
    svgPath`M${centerX - 14} ${baseY}L${centerX - 14} ${baseY - height + 14}L${centerX} ${baseY - height}L${centerX + 14} ${baseY - height + 14}L${centerX + 14} ${baseY}Z`,
    {
      colorWidth: 5,
      fill: Color.WOOD,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.WOOD_SHADE,
          path: svgPath`M${centerX + 4} ${baseY - height - 10}L${centerX + 20} ${baseY - height - 10}L${centerX + 20} ${baseY + 10}L${centerX + 4} ${baseY + 10}Z`,
        },
      ],
    },
  );
  drawing.shape(
    svgPath`M${centerX - 16} ${baseY - height + 16}C${centerX - 14} ${baseY - height - 8} ${centerX + 14} ${baseY - height - 8} ${centerX + 16} ${baseY - height + 16}C${centerX + 6} ${baseY - height + 10} ${centerX - 6} ${baseY - height + 10} ${centerX - 16} ${baseY - height + 16}Z`,
    { colorWidth: 4.5, fill: Color.WHITE, lineWidth: 4 },
  );
}

function roofSnow(leftCorner: Point, apex: Point, rightCorner: Point): string {
  const [leftX, leftY] = leftCorner;
  const [apexX, apexY] = apex;
  const [rightX, rightY] = rightCorner;
  const inner = [
    [rightX - 8, rightY + 4],
    [apexX, apexY + 26 * 1.4],
    [leftX + 8, leftY + 4],
  ] as const;
  const lower: Point[] = [];
  for (let index = 1; index < inner.length; index += 1) {
    const [startX, startY] = inner[index - 1] ?? apex;
    const [endX, endY] = inner[index] ?? apex;
    for (let step = 0; step < 6; step += 1) {
      const share = step / 6;
      lower.push([
        startX + (endX - startX) * share,
        startY + (endY - startY) * share + (step % 2 === 1 ? 10 : 0),
      ]);
    }
  }
  lower.push(inner.at(-1) ?? apex);
  let snow = `M${fixed(leftX)} ${fixed(leftY)}L${fixed(apexX)} ${fixed(apexY)}L${fixed(rightX)} ${fixed(rightY)}`;
  let previous = rightCorner;
  for (const current of lower) {
    const [previousX, previousY] = previous;
    const [currentX, currentY] = current;
    const middleX = (previousX + currentX) / 2;
    const middleY = (previousY + currentY) / 2 + 8;
    snow += `Q${fixed(middleX)} ${fixed(middleY)} ${fixed(currentX)} ${fixed(currentY)}`;
    previous = current;
  }
  return `${snow}Z`;
}

export type FenceOptions = {
  baseY: number;
  height: number;
  left: number;
  right: number;
  spacing?: number;
};

export type HouseOptions = {
  baseY: number;
  door?: string;
  hasChimney?: boolean;
  height: number;
  left: number;
  roof?: string;
  roofShade?: string;
  wall: string;
  wallShade: string;
  width: number;
};

export type PinePlacement = { baseY: number; centerX: number; height: number; width: number };

export type PostOptions = { baseY: number; centerX: number; height: number };

type WindowSpot = { left: number; top: number; width: number };
