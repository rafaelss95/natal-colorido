import type { Drawing } from '#drawing/kit/drawing';
import type { Point } from '#drawing/kit/path';
import type { CircleSpot } from '#drawing/parts/shapes';
import { Color } from '#drawing/kit/color';
import { circle, degreesToRadians, fixed, star } from '#drawing/kit/path';
import { svgPath } from '#drawing/kit/path-text';
import { PythonRandom } from '#drawing/kit/python-random';

const sparkleSizes = [10, 12, 14, 16] as const;
const snowflakeSizes = [10, 12, 14] as const;
const dotRadii = [5, 6, 7] as const;

export function cloud(drawing: Drawing, options: CloudOptions): void {
  const { centerX, centerY, width } = options;
  const height = width * 0.42;
  let path = `M${fixed(centerX - width / 2)} ${fixed(centerY + height / 2)}`;
  path += `C${fixed(centerX - width / 2 - height * 0.6)} ${fixed(centerY + height / 2)} ${fixed(centerX - width / 2 - height * 0.5)} ${fixed(centerY - height * 0.2)} ${fixed(centerX - width * 0.3)} ${fixed(centerY - height * 0.1)}`;
  path += `C${fixed(centerX - width * 0.3)} ${fixed(centerY - height * 0.9)} ${fixed(centerX + width * 0.05)} ${fixed(centerY - height * 1.1)} ${fixed(centerX + width * 0.12)} ${fixed(centerY - height * 0.45)}`;
  path += `C${fixed(centerX + width * 0.3)} ${fixed(centerY - height * 0.85)} ${fixed(centerX + width * 0.58)} ${fixed(centerY - height * 0.4)} ${fixed(centerX + width * 0.45)} ${fixed(centerY + height * 0.05)}`;
  path += `C${fixed(centerX + width * 0.62)} ${fixed(centerY + height * 0.05)} ${fixed(centerX + width * 0.62)} ${fixed(centerY + height / 2)} ${fixed(centerX + width * 0.45)} ${fixed(centerY + height / 2)}Z`;
  const shadeTop = fixed(centerY + height * 0.2);
  drawing.shape(path, {
    colorWidth: 6,
    fill: options.fill ?? Color.WHITE,
    lineWidth: 5,
    shades: [
      {
        fill: options.shade ?? Color.GRAY_SHADE,
        path: svgPath`M${centerX - width} ${shadeTop}L${centerX + width} ${shadeTop}L${centerX + width} ${centerY + height}L${centerX - width} ${centerY + height}Z`,
      },
    ],
  });
}

export function flurry(drawing: Drawing, points: ReadonlyArray<Point>, size: number): void {
  for (const [centerX, centerY] of points) {
    snowflake(drawing, { centerX, centerY, size, strokeWidth: 4 });
  }
}

export function moon(drawing: Drawing, { centerX, centerY, radius }: CircleSpot): void {
  drawing.group({ left: centerX, rotation: 20, top: centerY }, () => {
    const arc = fixed(radius * 1.25);
    const local = svgPath`M0 ${-radius}A${radius} ${radius} 0 1 0 0 ${radius}A${arc} ${arc} 0 0 1 0 ${-radius}Z`;
    const shadeTop = fixed(radius * 0.3);
    drawing.shape(local, {
      fill: Color.GOLD_LIGHT,
      shades: [
        {
          fill: Color.GOLD,
          path: svgPath`M${-radius * 2} ${shadeTop}L${radius} ${shadeTop}L${radius} ${radius * 2}L${-radius * 2} ${radius * 2}Z`,
        },
      ],
    });
  });
}

export function skySprinkle(drawing: Drawing, points: ReadonlyArray<Point>, seed: number): void {
  const generator = new PythonRandom(seed);
  for (const [centerX, centerY] of points) {
    const kind = generator.random();
    if (kind < 0.45) {
      sparkleStar(drawing, { centerX, centerY, size: generator.choice(sparkleSizes) });
    } else if (kind < 0.75) {
      snowflake(drawing, {
        centerX,
        centerY,
        size: generator.choice(snowflakeSizes),
        strokeWidth: 4,
      });
    } else {
      snowDots(drawing, [{ centerX, centerY, radius: generator.choice(dotRadii) }]);
    }
  }
}

export function snowDots(drawing: Drawing, dots: ReadonlyArray<CircleSpot>): void {
  for (const { centerX, centerY, radius } of dots) {
    drawing.shape(circle(centerX, centerY, radius), {
      fill: Color.SNOW_BLUE,
      lineWidth: 3,
      stroke: null,
    });
  }
}

export function snowflake(drawing: Drawing, options: SnowflakeOptions): void {
  const { centerX, centerY, size } = options;
  const strokeWidth = options.strokeWidth ?? 5;
  let path = '';
  for (let index = 0; index < 6; index += 1) {
    const angle = degreesToRadians(index * 60 - 90);
    const rayEndX = centerX + size * Math.cos(angle);
    const rayEndY = centerY + size * Math.sin(angle);
    path += `M${fixed(centerX)} ${fixed(centerY)}L${fixed(rayEndX)} ${fixed(rayEndY)}`;
    for (const side of [-1, 1] as const) {
      const branch = angle + side * degreesToRadians(40);
      const branchX = centerX + size * 0.58 * Math.cos(angle);
      const branchY = centerY + size * 0.58 * Math.sin(angle);
      const endX = branchX + size * 0.3 * Math.cos(branch);
      const endY = branchY + size * 0.3 * Math.sin(branch);
      path += `M${fixed(branchX)} ${fixed(branchY)}L${fixed(endX)} ${fixed(endY)}`;
    }
  }
  drawing.line(path, {
    color: Color.SNOW_BLUE,
    colorWidth: strokeWidth,
    lineWidth: strokeWidth - 1,
  });
}

export function sparkleStar(drawing: Drawing, { centerX, centerY, size }: Sparkle): void {
  drawing.shape(star(centerX, centerY, size, size * 0.45), {
    colorWidth: 5,
    fill: Color.GOLD,
    lineWidth: 4.5,
    shades: [
      {
        fill: Color.GOLD_SHADE,
        path: star(centerX + size * 0.18, centerY + size * 0.18, size, size * 0.45),
      },
    ],
  });
}

export function twinkles(drawing: Drawing, points: ReadonlyArray<Point>, size: number): void {
  for (const [centerX, centerY] of points) {
    sparkleStar(drawing, { centerX, centerY, size });
  }
}

export type CloudOptions = {
  centerX: number;
  centerY: number;
  fill?: string;
  shade?: string;
  width: number;
};

export type SnowflakeOptions = {
  centerX: number;
  centerY: number;
  size: number;
  strokeWidth?: number;
};

export type Sparkle = { centerX: number; centerY: number; size: number };
