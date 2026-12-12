import type { Drawing } from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, fixed, roundedPolygon, star } from '#drawing/kit/path.ts';
import { PythonRandom } from '#drawing/kit/python-random.ts';

export enum GiftPattern {
  DOTS = 'dots',
  HEARTS = 'hearts',
  STARS = 'stars',
}

export function gift(drawing: Drawing, options: GiftOptions): void {
  const { fill, height, left, shade, top, width } = options;
  const ribbon = options.ribbon ?? Color.GOLD;
  const ribbonShade = options.ribbonShade ?? Color.GOLD_SHADE;
  const lid = height * 0.24;
  drawing.shape(
    roundedPolygon(
      [
        [left, top + lid],
        [left + width, top + lid],
        [left + width, top + height],
        [left, top + height],
      ],
      0.05,
    ),
    {
      fill,
      shades: [
        {
          fill: shade,
          path: svgPath`M${left + width * 0.72} ${top}L${left + width + 10} ${top}L${left + width + 10} ${top + height + 10}L${left + width * 0.72} ${top + height + 10}Z`,
        },
      ],
    },
  );
  giftRibbon(drawing, options);
  giftLid(drawing, options);
  if (options.hasBow === false) {
    return;
  }
  giftBow(drawing, { left: left + width / 2, ribbon, ribbonShade, top, width });
}

export function wrappedGift(drawing: Drawing, options: WrappedGiftOptions): void {
  const { height, left, top, width } = options;
  gift(drawing, options);
  const lid = height * 0.24;
  const generator = new PythonRandom(options.seed ?? 0);
  const areas = [
    { from: left + 8, to: left + width / 2 - width * 0.08 - 8 },
    { from: left + width / 2 + width * 0.08 + 8, to: left + width - 8 },
  ] as const;
  for (const { from, to } of areas) {
    if (to - from < 14) {
      continue;
    }
    for (let row = 0; row < 2; row += 1) {
      const patternX = generator.uniform(from, to);
      const patternY = top + lid + (height - lid) * (0.3 + row * 0.4);
      giftMark(drawing, {
        centerX: patternX,
        centerY: patternY,
        pattern: options.pattern ?? GiftPattern.DOTS,
      });
    }
  }
}

function giftBow(drawing: Drawing, { left, ribbon, ribbonShade, top, width }: BowOptions): void {
  const loop = width * 0.28;
  for (const side of [-1, 1] as const) {
    drawing.shape(
      svgPath`M${left} ${top}C${fixed(left + side * loop * 1.4)} ${fixed(top - loop * 1.2)} ${fixed(left + side * loop * 1.6)} ${fixed(top + loop * 0.1)} ${left} ${top}Z`,
      {
        colorWidth: 5,
        fill: ribbon,
        lineWidth: 4.5,
        shades: [
          {
            fill: ribbonShade,
            path: svgPath`M${left} ${top}L${fixed(left + side * loop * 1.7)} ${top}L${fixed(left + side * loop * 1.7)} ${top + 20}L${left} ${top + 20}Z`,
          },
        ],
      },
    );
  }
  drawing.shape(circle(left, top, width * 0.07 + 3), {
    colorWidth: 5,
    fill: ribbon,
    lineWidth: 4.5,
  });
}

function giftLid(drawing: Drawing, options: GiftOptions): void {
  const { fill, height, left, shade, top, width } = options;
  const lid = height * 0.24;
  const band = width * 0.16;
  const center = left + width / 2;
  drawing.shape(
    roundedPolygon(
      [
        [left - 8, top],
        [left + width + 8, top],
        [left + width + 8, top + lid + 2],
        [left - 8, top + lid + 2],
      ],
      0.12,
    ),
    {
      fill,
      shades: [
        {
          fill: shade,
          path: svgPath`M${left + width * 0.72} ${top - 4}L${left + width + 12} ${top - 4}L${left + width + 12} ${top + lid + 6}L${left + width * 0.72} ${top + lid + 6}Z`,
        },
      ],
    },
  );
  drawing.shape(
    roundedPolygon(
      [
        [center - band / 2, top],
        [center + band / 2, top],
        [center + band / 2, top + lid + 2],
        [center - band / 2, top + lid + 2],
      ],
      0.02,
    ),
    { colorWidth: 5, fill: options.ribbon ?? Color.GOLD, lineWidth: 4.5 },
  );
}

function giftRibbon(drawing: Drawing, options: GiftOptions): void {
  const { height, left, top, width } = options;
  const lid = height * 0.24;
  const band = width * 0.16;
  const center = left + width / 2;
  drawing.shape(
    roundedPolygon(
      [
        [center - band / 2, top + lid],
        [center + band / 2, top + lid],
        [center + band / 2, top + height],
        [center - band / 2, top + height],
      ],
      0.02,
    ),
    {
      colorWidth: 5,
      fill: options.ribbon ?? Color.GOLD,
      lineWidth: 4.5,
      shades: [
        {
          fill: options.ribbonShade ?? Color.GOLD_SHADE,
          path: svgPath`M${center + band * 0.1} ${top}L${center + band} ${top}L${center + band} ${top + height}L${center + band * 0.1} ${top + height}Z`,
        },
      ],
    },
  );
}

function giftMark(drawing: Drawing, { centerX, centerY, pattern }: GiftMark): void {
  const style = { colorWidth: 3.5, fill: Color.WHITE, lineWidth: 3 };
  switch (pattern) {
    case GiftPattern.DOTS: {
      drawing.shape(circle(centerX, centerY, 6), style);
      return;
    }
    case GiftPattern.HEARTS: {
      drawing.shape(
        `M${fixed(centerX)} ${fixed(centerY + 8)}C${fixed(centerX - 14)} ${fixed(centerY - 2)} ${fixed(centerX - 6)} ${fixed(centerY - 13)} ${fixed(centerX)} ${fixed(centerY - 5)}C${fixed(centerX + 6)} ${fixed(centerY - 13)} ${fixed(centerX + 14)} ${fixed(centerY - 2)} ${fixed(centerX)} ${fixed(centerY + 8)}Z`,
        style,
      );
      return;
    }
    case GiftPattern.STARS: {
      drawing.shape(star(centerX, centerY, 10, 4.5), style);
    }
  }
}

type BowOptions = { left: number; ribbon: string; ribbonShade: string; top: number; width: number };

type GiftMark = { centerX: number; centerY: number; pattern: GiftPattern };

export type GiftOptions = {
  fill: string;
  hasBow?: boolean;
  height: number;
  left: number;
  ribbon?: string;
  ribbonShade?: string;
  shade: string;
  top: number;
  width: number;
};

type GiftPatternOptions = { pattern?: GiftPattern; seed?: number };

export type WrappedGiftOptions = GiftOptions & GiftPatternOptions;
