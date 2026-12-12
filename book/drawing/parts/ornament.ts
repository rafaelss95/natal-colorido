import type { Drawing } from '#drawing/kit/drawing.ts';
import type { Point } from '#drawing/kit/path.ts';
import { Color } from '#drawing/kit/color.ts';
import { circle, ellipse, fixed, star } from '#drawing/kit/path.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';
import { snowflake } from '#drawing/parts/sky.ts';

export enum OrnamentPattern {
  BAND = 'band',
  DOTS = 'dots',
  PLAIN = 'plain',
  SNOWFLAKE = 'snowflake',
  STAR = 'star',
  STRIPES = 'stripes',
  ZIGZAG = 'zigzag',
}

export function ornament(drawing: Drawing, options: OrnamentOptions): void {
  const { centerX, centerY, fill, radius, shade } = options;
  drawing.shape(
    rectangle(
      {
        height: radius * 0.4,
        left: centerX - radius * 0.28,
        top: centerY - radius - radius * 0.32,
        width: radius * 0.56,
      },
      0.2,
    ),
    {
      colorWidth: 5,
      fill: Color.GOLD,
      lineWidth: 4.5,
      shades: [
        {
          fill: Color.GOLD_SHADE,
          path: rightShade({
            height: radius * 0.4,
            left: centerX - radius * 0.28,
            top: centerY - radius * 1.32,
            width: radius * 0.56,
          }),
        },
      ],
    },
  );
  drawing.line(
    `M${fixed(centerX - radius * 0.1)} ${fixed(centerY - radius * 1.32)}Q${String(centerX)} ${fixed(centerY - radius * 1.62)} ${fixed(centerX + radius * 0.1)} ${fixed(centerY - radius * 1.32)}`,
    { colorWidth: 4, lineWidth: 3.5 },
  );
  const body = circle(centerX, centerY, radius);
  drawing.shape(body, {
    fill,
    shades: [
      { fill: shade, path: circle(centerX + radius * 0.25, centerY + radius * 0.25, radius) },
    ],
  });
  drawPattern(drawing, options, body);
  drawing.shape(body, { fill: Color.NONE, lineFill: Color.NONE });
  drawing.paint(
    ellipse(centerX - radius * 0.42, centerY - radius * 0.42, radius * 0.16, radius * 0.1),
    { fill: Color.WHITE, opacity: '0.8' },
  );
}

function drawBand(drawing: Drawing, options: OrnamentOptions, body: string): void {
  const { centerX, centerY, radius } = options;
  const left = fixed(centerX - radius);
  const right = fixed(centerX + radius);
  const top = fixed(centerY - radius * 0.18);
  const bottom = fixed(centerY + radius * 0.18);
  drawing.shape(`M${left} ${top}L${right} ${top}L${right} ${bottom}L${left} ${bottom}Z`, {
    colorWidth: 4.5,
    fill: options.accent ?? Color.WHITE,
    lineWidth: 4,
  });
  drawing.shape(body, { fill: Color.NONE, lineFill: Color.NONE });
  for (let index = -2; index < 3; index += 1) {
    drawing.shape(star(centerX + index * radius * 0.4, centerY, radius * 0.11, radius * 0.05), {
      colorWidth: 3,
      fill: Color.GOLD,
      lineWidth: 3,
    });
  }
}

function drawDots(drawing: Drawing, options: OrnamentOptions): void {
  const { centerX, centerY, radius } = options;
  for (let index = 0; index < 9; index += 1) {
    const angle = index * 2.4;
    const distance = radius * (0.25 + (0.55 * ((index * 37) % 10)) / 10);
    drawing.shape(
      circle(
        centerX + distance * Math.cos(angle),
        centerY + distance * Math.sin(angle),
        radius * 0.1,
      ),
      { colorWidth: 3.5, fill: options.accent ?? Color.WHITE, lineWidth: 3 },
    );
  }
}

function drawPattern(drawing: Drawing, options: OrnamentOptions, body: string): void {
  const { centerX, centerY, radius } = options;
  switch (options.pattern ?? OrnamentPattern.BAND) {
    case OrnamentPattern.BAND: {
      drawBand(drawing, options, body);
      break;
    }
    case OrnamentPattern.DOTS: {
      drawDots(drawing, options);
      break;
    }
    case OrnamentPattern.PLAIN: {
      break;
    }
    case OrnamentPattern.SNOWFLAKE: {
      snowflake(drawing, { centerX, centerY, size: radius * 0.6, strokeWidth: 5 });
      break;
    }
    case OrnamentPattern.STAR: {
      drawing.shape(star(centerX, centerY, radius * 0.55, radius * 0.24), {
        colorWidth: 4.5,
        fill: options.accent ?? Color.WHITE,
        lineWidth: 4,
      });
      break;
    }
    case OrnamentPattern.STRIPES: {
      drawStripes(drawing, options, body);
      break;
    }
    case OrnamentPattern.ZIGZAG: {
      drawZigzag(drawing, options, body);
    }
  }
}

function drawStripes(drawing: Drawing, options: OrnamentOptions, body: string): void {
  const { centerX, centerY, radius } = options;
  for (const offset of [-0.5, 0, 0.5] as const) {
    const path = `M${fixed(centerX - radius)} ${fixed(centerY + offset * radius - radius * 0.3)}L${fixed(centerX + radius)} ${fixed(centerY + offset * radius + radius * 0.3)}`;
    drawTrack(drawing, { accent: options.accent ?? Color.WHITE, body, path, width: radius * 0.16 });
  }
}

function drawTrack(drawing: Drawing, { accent, body, path, width }: Track): void {
  drawing.line(path, {
    clip: body,
    color: Color.OUTLINE,
    colorWidth: width + 4,
    lineWidth: width + 4,
  });
  drawing.line(path, {
    clip: body,
    color: accent,
    colorWidth: width - 4,
    lineColor: Color.WHITE,
    lineWidth: width - 4,
  });
}

function drawZigzag(drawing: Drawing, options: OrnamentOptions, body: string): void {
  const { centerX, centerY, radius } = options;
  const points: Point[] = [];
  for (let index = 0; index < 9; index += 1) {
    points.push([centerX - radius + (index * radius) / 4, centerY + (-1) ** index * radius * 0.14]);
  }
  const path = `M${points.map(([pointX, pointY]) => `${fixed(pointX)} ${fixed(pointY)}`).join('L')}`;
  drawTrack(drawing, { accent: options.accent ?? Color.WHITE, body, path, width: radius * 0.14 });
}

export type OrnamentOptions = {
  accent?: string;
  centerX: number;
  centerY: number;
  fill: string;
  pattern?: OrnamentPattern;
  radius: number;
  shade: string;
};

type Track = { accent: string; body: string; path: string; width: number };
