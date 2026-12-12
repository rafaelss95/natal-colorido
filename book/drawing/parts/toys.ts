import type { Drawing } from '#drawing/kit/drawing.ts';
import type { Frame } from '#drawing/parts/shapes.ts';
import { Color } from '#drawing/kit/color.ts';
import { cycleItem } from '#drawing/kit/list.ts';
import { svgPath } from '#drawing/kit/path-text.ts';
import { circle, ellipse, fixed, star } from '#drawing/kit/path.ts';
import { PythonRandom } from '#drawing/kit/python-random.ts';
import { Version } from '#drawing/kit/version.ts';
import { box, rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { snowflake, sparkleStar } from '#drawing/parts/sky.ts';

export enum MugPattern {
  HEARTS = 'hearts',
  SNOWFLAKE = 'snowflake',
  STARS = 'stars',
}

enum BlockSymbolKind {
  CIRCLE = 'circle',
  HEART = 'heart',
  STAR = 'star',
}

enum ToyColor {
  COCOA = '#7a4a2a',
}

const blockColors = [
  { fill: Color.RED, shade: Color.RED_SHADE },
  { fill: Color.BLUE, shade: Color.BLUE_SHADE },
  { fill: Color.GOLD, shade: Color.GOLD_SHADE },
  { fill: Color.GREEN, shade: Color.GREEN_SHADE },
] as const;
const blockSymbols = [BlockSymbolKind.STAR, BlockSymbolKind.HEART, BlockSymbolKind.CIRCLE] as const;
const marshmallows = [
  { centerX: -30, centerY: -156, radius: 16 },
  { centerX: 4, centerY: -164, radius: 18 },
  { centerX: 34, centerY: -154, radius: 15 },
] as const;
const mugHearts = [
  [-30, -96],
  [10, -64],
  [30, -112],
] as const;
const mugStars = [
  [-34, -100],
  [6, -70],
  [28, -114],
] as const;
const steamOffsets = [-30, 6, 40] as const;
const windowStarSizes = [8, 10, 12] as const;

export function ball(drawing: Drawing, options: BallOptions): void {
  const { centerX, centerY, radius } = options;
  const body = circle(centerX, centerY, radius);
  drawing.shape(body, {
    fill: options.fill ?? Color.RED,
    shades: [
      {
        fill: options.shade ?? Color.RED_SHADE,
        path: circle(centerX + radius * 0.25, centerY + radius * 0.25, radius),
      },
    ],
  });
  for (const offset of [-0.42, 0.42] as const) {
    const stripeX = centerX + offset * radius;
    const bend = offset * radius * 0.5;
    drawing.line(
      `M${fixed(stripeX)} ${fixed(centerY - radius)}Q${fixed(stripeX + bend)} ${fixed(centerY)} ${fixed(stripeX)} ${fixed(centerY + radius)}`,
      { clip: body, color: Color.WHITE, colorWidth: radius * 0.34, only: Version.COLOR },
    );
    for (const edge of [-radius * 0.17, radius * 0.17]) {
      drawing.line(
        `M${fixed(stripeX + edge)} ${fixed(centerY - radius)}Q${fixed(stripeX + edge + bend)} ${fixed(centerY)} ${fixed(stripeX + edge)} ${fixed(centerY + radius)}`,
        { clip: body, colorWidth: 4, lineWidth: 3.5 },
      );
    }
  }
  drawing.shape(body, { fill: Color.NONE, lineFill: Color.NONE });
  drawing.paint(
    ellipse(centerX - radius * 0.45, centerY - radius * 0.45, radius * 0.16, radius * 0.1),
    { fill: Color.WHITE, opacity: '0.8' },
  );
}

export function blocks(drawing: Drawing, options: BlocksOptions): void {
  const { baseY, left, size } = options;
  const positions = [
    [left, baseY - size],
    [left + size + 6, baseY - size],
    [left + size / 2 + 3, baseY - size * 2 - 4],
  ] as const;
  for (const [index, [blockLeft, blockTop]] of positions.slice(0, options.count ?? 3).entries()) {
    const colors = cycleItem(blockColors, index);
    box(drawing, {
      amount: 0.08,
      colorWidth: 6,
      fill: colors.fill,
      height: size,
      left: blockLeft,
      lineWidth: 5,
      shade: colors.shade,
      top: blockTop,
      width: size,
    });
    blockSymbol(drawing, {
      centerX: blockLeft + size / 2,
      centerY: blockTop + size / 2,
      index,
      size,
    });
  }
}

export function drum(drawing: Drawing, options: DrumOptions): void {
  const { baseY, centerX, height, width } = options;
  drawing.shape(
    svgPath`M${centerX - width / 2} ${baseY - height}L${centerX - width / 2} ${baseY}A${width / 2} ${width * 0.14} 0 0 0 ${centerX + width / 2} ${baseY}L${centerX + width / 2} ${baseY - height}Z`,
    {
      fill: options.fill ?? Color.RED,
      shades: [
        {
          fill: options.shade ?? Color.RED_SHADE,
          path: rightShade({
            height: height + width * 0.14,
            left: centerX - width / 2,
            top: baseY - height,
            width,
          }),
        },
      ],
    },
  );
  const zigzag: string[] = [];
  for (let step = 0; step < 9; step += 1) {
    const zigzagY = baseY - height + (step % 2 === 0 ? height * 0.2 : height * 0.8);
    zigzag.push(`${fixed(centerX - width / 2 + (width * step) / 8)} ${fixed(zigzagY)}`);
  }
  drawing.line(`M${zigzag.join('L')}`, { color: Color.GOLD, colorWidth: 6, lineWidth: 4.5 });
  drawing.shape(ellipse(centerX, baseY - height, width / 2, width * 0.14), {
    colorWidth: 6,
    fill: Color.WHITE,
    lineWidth: 5,
  });
  drawing.shape(
    svgPath`M${centerX - width / 2} ${baseY - 14}A${width / 2} ${width * 0.14} 0 0 0 ${centerX + width / 2} ${baseY - 14}L${centerX + width / 2} ${baseY}A${width / 2} ${width * 0.14} 0 0 1 ${centerX - width / 2} ${baseY}Z`,
    { colorWidth: 5, fill: Color.GOLD, lineWidth: 4.5 },
  );
  drawing.line(
    svgPath`M${centerX - width * 0.2} ${baseY - height - 8}L${centerX - width * 0.5} ${baseY - height - 60}M${centerX + width * 0.15} ${baseY - height - 6}L${centerX + width * 0.42} ${baseY - height - 64}`,
    { color: Color.WOOD, colorWidth: 8, lineWidth: 5 },
  );
}

export function mug(drawing: Drawing, options: MugOptions): void {
  const { fill, shade } = options;
  drawing.group({ left: options.centerX, scale: options.size, top: options.baseY }, () => {
    drawing.tube('M60 -120C110 -120 110 -50 60 -50', { fill, innerWidth: 16 });
    drawing.shape('M-70 -150L70 -150L62 -10C60 0 52 6 40 6L-40 6C-52 6 -60 0 -62 -10Z', {
      fill,
      shades: [{ fill: shade, path: 'M30 -160L90 -160L90 20L30 20Z' }],
    });
    drawing.shape(ellipse(0, -150, 70, 16), { colorWidth: 6, fill: ToyColor.COCOA, lineWidth: 5 });
    for (const { centerX, centerY, radius } of marshmallows) {
      const frame = {
        height: radius * 2,
        left: centerX - radius,
        top: centerY - radius,
        width: radius * 2,
      };
      drawing.shape(rectangle(frame, 0.3), {
        colorWidth: 5,
        fill: Color.WHITE,
        lineWidth: 4.5,
        shades: [{ fill: Color.ICING_SHADE, path: rightShade(frame, 0.3) }],
      });
    }
    mugDecoration(drawing, options.pattern ?? MugPattern.HEARTS);
    for (const steamX of steamOffsets) {
      drawing.line(
        svgPath`M${steamX} -186C${steamX - 14} -206 ${steamX + 14} -220 ${steamX} -240`,
        { color: Color.GRAY, colorWidth: 5, lineWidth: 4.5 },
      );
    }
  });
}

export function windowNight(drawing: Drawing, options: WindowNightOptions): void {
  const { height, left, top, width } = options;
  const frame = options.frame ?? Color.WHITE;
  const pane = rectangle(options, 0.03);
  const shadeTop = fixed(top + height * 0.72);
  drawing.shape(pane, {
    colorWidth: 6,
    fill: Color.NIGHT,
    lineWidth: 5,
    shades: [
      {
        fill: Color.NIGHT_SHADE,
        path: svgPath`M${left} ${shadeTop}L${left + width} ${shadeTop}L${left + width} ${top + height}L${left} ${top + height}Z`,
      },
    ],
  });
  const generator = new PythonRandom(options.seed ?? 2);
  for (let index = 0; index < 6; index += 1) {
    const centerX = generator.uniform(left + 20, left + width - 20);
    const centerY = generator.uniform(top + 20, top + height * 0.55);
    const size = generator.choice(windowStarSizes);
    sparkleStar(drawing, { centerX, centerY, size });
  }
  drawing.shape(
    svgPath`M${left} ${fixed(top + height * 0.8)}C${fixed(left + width * 0.3)} ${fixed(top + height * 0.68)} ${fixed(left + width * 0.6)} ${fixed(top + height * 0.86)} ${left + width} ${fixed(top + height * 0.74)}L${left + width} ${top + height}L${left} ${top + height}Z`,
    { colorWidth: 5, fill: Color.WHITE, lineWidth: 4.5, stroke: Color.SNOW_EDGE },
  );
  drawing.line(
    svgPath`M${left + width / 2} ${top}L${left + width / 2} ${top + height}M${left} ${top + height / 2}L${left + width} ${top + height / 2}`,
    { color: frame, colorWidth: 12, lineWidth: 5 },
  );
  drawing.shape(pane, { colorWidth: 7, fill: Color.NONE, lineFill: Color.NONE, lineWidth: 6 });
  drawing.shape(
    rectangle({ height: 22, left: left - 16, top: top + height - 4, width: width + 32 }, 0.3),
    {
      colorWidth: 6,
      fill: frame,
      lineWidth: 5,
      shades: [
        {
          fill: Color.ICING_SHADE,
          path: svgPath`M${left - 20} ${top + height + 10}L${left + width + 20} ${top + height + 10}L${left + width + 20} ${top + height + 24}L${left - 20} ${top + height + 24}Z`,
        },
      ],
    },
  );
}

function blockSymbol(drawing: Drawing, { centerX, centerY, index, size }: BlockSymbol): void {
  const style = { colorWidth: 4, fill: Color.WHITE, lineWidth: 3.5 };
  switch (cycleItem(blockSymbols, index)) {
    case BlockSymbolKind.CIRCLE: {
      drawing.shape(circle(centerX, centerY, size * 0.22), style);
      return;
    }
    case BlockSymbolKind.HEART: {
      const unit = size * 0.22;
      drawing.shape(
        `M${fixed(centerX)} ${fixed(centerY + unit)}C${fixed(centerX - unit * 2)} ${fixed(centerY - unit * 0.2)} ${fixed(centerX - unit)} ${fixed(centerY - unit * 1.6)} ${fixed(centerX)} ${fixed(centerY - unit * 0.5)}C${fixed(centerX + unit)} ${fixed(centerY - unit * 1.6)} ${fixed(centerX + unit * 2)} ${fixed(centerY - unit * 0.2)} ${fixed(centerX)} ${fixed(centerY + unit)}Z`,
        style,
      );
      return;
    }
    case BlockSymbolKind.STAR: {
      drawing.shape(star(centerX, centerY, size * 0.3, size * 0.13), style);
    }
  }
}

function mugDecoration(drawing: Drawing, pattern: MugPattern): void {
  switch (pattern) {
    case MugPattern.HEARTS: {
      for (const [heartX, heartY] of mugHearts) {
        drawing.shape(
          svgPath`M${heartX} ${heartY + 12}C${heartX - 22} ${heartY - 4} ${heartX - 10} ${heartY - 20} ${heartX} ${heartY - 8}C${heartX + 10} ${heartY - 20} ${heartX + 22} ${heartY - 4} ${heartX} ${heartY + 12}Z`,
          { colorWidth: 4, fill: Color.WHITE, lineWidth: 3.5 },
        );
      }
      return;
    }
    case MugPattern.SNOWFLAKE: {
      snowflake(drawing, { centerX: -4, centerY: -84, size: 34, strokeWidth: 5 });
      return;
    }
    case MugPattern.STARS: {
      for (const [starX, starY] of mugStars) {
        drawing.shape(star(starX, starY, 14, 6), {
          colorWidth: 4,
          fill: Color.WHITE,
          lineWidth: 3.5,
        });
      }
    }
  }
}

export type BallOptions = {
  centerX: number;
  centerY: number;
  fill?: string;
  radius: number;
  shade?: string;
};

type BlockSymbol = { centerX: number; centerY: number; index: number; size: number };

export type BlocksOptions = { baseY: number; count?: number; left: number; size: number };

export type DrumOptions = {
  baseY: number;
  centerX: number;
  fill?: string;
  height: number;
  shade?: string;
  width: number;
};

export type MugOptions = {
  baseY: number;
  centerX: number;
  fill: string;
  pattern?: MugPattern;
  shade: string;
  size: number;
};

export type WindowNightOptions = Frame & WindowNightStyle;

type WindowNightStyle = { frame?: string; seed?: number };
