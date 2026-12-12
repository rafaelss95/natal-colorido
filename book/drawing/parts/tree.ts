import type { Drawing } from '#drawing/kit/drawing.ts';
import type { Point } from '#drawing/kit/path.ts';
import { Color } from '#drawing/kit/color.ts';
import { cycleItem, pairs } from '#drawing/kit/list.ts';
import { fixed, polygon, star } from '#drawing/kit/path.ts';
import { PythonRandom } from '#drawing/kit/python-random.ts';
import { stringLights } from '#drawing/parts/decorations.ts';
import { OrnamentPattern, ornament } from '#drawing/parts/ornament.ts';
import { palette } from '#drawing/parts/palette.ts';
import { rectangle, rightShade } from '#drawing/parts/shapes.ts';

const ornamentPatterns = [
  OrnamentPattern.PLAIN,
  OrnamentPattern.DOTS,
  OrnamentPattern.BAND,
  OrnamentPattern.STAR,
] as const;

export function decoratedTree(drawing: Drawing, options: DecoratedTreeOptions): void {
  const { baseY, centerX, height } = options;
  const generator = new PythonRandom(options.seed ?? 5);
  const layers = treeLayers(options);
  const trunk = {
    height: height * 0.06 + 10,
    left: centerX - 24,
    top: baseY - height * 0.06 - 10,
    width: 48,
  };
  drawing.shape(rectangle(trunk, 0.1), {
    colorWidth: 6,
    fill: Color.BROWN,
    lineWidth: 5,
    shades: [{ fill: Color.BROWN_SHADE, path: rightShade(trunk) }],
  });
  for (const layer of layers.toReversed()) {
    treeLayer(drawing, centerX, layer);
  }
  for (const [index, { bottom, half, top }] of layers.entries()) {
    if (index === 0) {
      continue;
    }
    const swagY = bottom - (bottom - top) * 0.55;
    drawing.tube(
      `M${fixed(centerX - half * 0.62)} ${fixed(swagY)}Q${fixed(centerX)} ${fixed(swagY + 48)} ${fixed(centerX + half * 0.62)} ${fixed(swagY - 12)}`,
      { fill: Color.GOLD, innerWidth: 10 },
    );
    if (options.hasLights === true) {
      const points = [
        [centerX - half * 0.6, swagY + 10],
        [centerX + half * 0.6, swagY],
      ] as const;
      stringLights(drawing, { points, seed: generator.integerBetween(0, 99), spacing: 42 });
    }
  }
  treeOrnaments(drawing, { centerX, generator, layers });
  if (options.hasTopper !== false) {
    drawing.shape(star(centerX, baseY - height - 10, 50, 22), {
      fill: Color.GOLD,
      shades: [{ fill: Color.GOLD_SHADE, path: star(centerX + 8, baseY - height - 2, 50, 22) }],
    });
  }
}

function treeOrnaments(drawing: Drawing, { centerX, generator, layers }: OrnamentSpread): void {
  for (const [index, { bottom, half }] of layers.entries()) {
    const count = index + 1;
    for (let step = 0; step < count; step += 1) {
      const ornamentX =
        centerX - half * 0.7 + (half * 1.4 * (step + 0.5)) / count + generator.uniform(-8, 8);
      const ornamentY = bottom - 26 - generator.uniform(0, 8);
      const colors = cycleItem(palette, index * 3 + step);
      ornament(drawing, {
        centerX: ornamentX,
        centerY: ornamentY,
        fill: colors.fill,
        pattern: cycleItem(ornamentPatterns, index + step),
        radius: 15 + index * 2,
        shade: colors.shade,
      });
    }
  }
}

function treeLayer(drawing: Drawing, centerX: number, { bottom, half, top }: TreeLayer): void {
  const points: Point[] = [];
  for (let step = 0; step < 7; step += 1) {
    points.push([centerX - half + (half * 2 * step) / 6, bottom]);
  }
  let path = `M${fixed(centerX)} ${fixed(top)}C${fixed(centerX + half * 0.3)} ${fixed(top + (bottom - top) * 0.4)} ${fixed(centerX + half * 0.7)} ${fixed(bottom - 30)} ${fixed(centerX + half)} ${fixed(bottom)}`;
  for (const [[startX, startY], [endX, endY]] of pairs(points.toReversed())) {
    path += `Q${fixed((startX + endX) / 2)} ${fixed(startY + 18)} ${fixed(endX)} ${fixed(endY)}`;
  }
  path += `C${fixed(centerX - half * 0.7)} ${fixed(bottom - 30)} ${fixed(centerX - half * 0.3)} ${fixed(top + (bottom - top) * 0.4)} ${fixed(centerX)} ${fixed(top)}Z`;
  drawing.shape(path, {
    colorWidth: 6,
    fill: Color.GREEN,
    lineWidth: 5,
    shades: [
      {
        fill: Color.GREEN_SHADE,
        path: polygon([
          [centerX + 4, top - 10],
          [centerX + half + 30, bottom + 30],
          [centerX + 4, bottom + 30],
        ]),
      },
    ],
  });
}

function treeLayers({ baseY, height, width }: DecoratedTreeOptions): ReadonlyArray<TreeLayer> {
  const layers: TreeLayer[] = [];
  for (let index = 0; index < 4; index += 1) {
    layers.push({
      bottom: baseY - height * 0.48 + index * height * 0.15,
      half: width * (0.26 + index * 0.08 + index * index * 0.02),
      top: baseY - height + index * height * 0.2,
    });
  }
  return layers;
}

export type DecoratedTreeOptions = {
  baseY: number;
  centerX: number;
  hasLights?: boolean;
  hasTopper?: boolean;
  height: number;
  seed?: number;
  width: number;
};

type OrnamentSpread = {
  centerX: number;
  generator: PythonRandom;
  layers: ReadonlyArray<TreeLayer>;
};

type TreeLayer = { bottom: number; half: number; top: number };
