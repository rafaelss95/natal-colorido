import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Mask } from '#drawing/sprites/mask.ts';
import type { Sprite } from '#drawing/sprites/sprite.ts';
import type { SvgSource } from '#drawing/sprites/svg-source.ts';
import { Color } from '#drawing/kit/color.ts';
import { Connectivity, labelComponents } from '#drawing/sprites/components.ts';
import { ContourMode } from '#drawing/sprites/contours.ts';
import { maskPath } from '#drawing/sprites/mask-path.ts';
import {
  belowThreshold,
  bounds,
  combine,
  dilate,
  ellipseKernel,
  interior,
  inverse,
} from '#drawing/sprites/mask.ts';
import { renderSvgFile } from '#drawing/sprites/raster.ts';
import { readSvgSource } from '#drawing/sprites/svg-source.ts';

const RENDER_WIDTH_IN_PIXELS = 1600;
const INK_RENDER_WIDTH_IN_PIXELS = 3200;
const INK_LIMIT = 128;
const MINIMUM_PART_AREA_IN_PIXELS = 200;
const MINIMUM_CONTOUR_AREA_IN_PIXELS = 4;
const CLOSING_KERNEL_SIZE_IN_PIXELS = 7;
const GROWTH_KERNEL_SIZE_IN_PIXELS = 5;
const SILHOUETTE_EPSILON_IN_PIXELS = 1;
const FILL_EPSILON_IN_PIXELS = 0.8;
const INK_EPSILON_IN_PIXELS = 0.6;
const whiteFillPattern = /fill="(?:#ffffff|#fff|white)"/u;

export async function buildSheetSprite(sheetFolder: string, pose: SheetPose): Promise<Sprite> {
  const filePath = join(sheetFolder, pose.source);
  const source = readSvgSource(readFileSync(filePath, 'utf8'));
  const scale = RENDER_WIDTH_IN_PIXELS / source.viewBox.width;
  const ink = belowThreshold(await renderSvgFile(filePath, RENDER_WIDTH_IN_PIXELS), INK_LIMIT);
  const regionLabels = rankedRegions(ink);
  const shape = silhouette(ink, labelMask(regionLabels, ink, pose.background));
  const pathOf = (mask: Mask, epsilon: number, pixelScale: number): string =>
    maskPath(mask, {
      epsilon,
      minimumArea: MINIMUM_CONTOUR_AREA_IN_PIXELS,
      mode: ContourMode.TWO_LEVEL,
      offsetX: source.viewBox.left,
      offsetY: source.viewBox.top,
      scale: pixelScale,
    });
  const silhouettePath = pathOf(shape, SILHOUETTE_EPSILON_IN_PIXELS, scale);
  const growth = ellipseKernel(GROWTH_KERNEL_SIZE_IN_PIXELS);
  const fills = pose.regions.map(({ color, labels }) => {
    const mask = combine(dilate(labelMask(regionLabels, ink, labels), growth), shape);
    return `<path fill="${color}" fill-rule="evenodd" d="${pathOf(mask, FILL_EPSILON_IN_PIXELS, scale)}"/>`;
  });
  const inkLayer = await inkLayerOf(filePath, source, pathOf);
  const box = bounds(shape);
  const clip = `<clipPath id="{id}"><path clip-rule="evenodd" d="${silhouettePath}"/></clipPath>`;
  const base = `<path fill="${Color.WHITE}" fill-rule="evenodd" d="${silhouettePath}"/>`;
  return {
    bounds: {
      height: (box.bottom - box.top + 1) / scale,
      left: box.left / scale + source.viewBox.left,
      top: box.top / scale + source.viewBox.top,
      width: (box.right - box.left + 1) / scale,
    },
    color: `${clip}${base}<g clip-path="url(#{id})">${fills.join('')}${inkLayer}</g>`,
    line: `${clip}${base}<g clip-path="url(#{id})">${source.inner}</g>`,
  };
}

async function inkLayerOf(filePath: string, source: SvgSource, pathOf: PathMaker): Promise<string> {
  if (!whiteFillPattern.test(source.inner)) {
    return source.inner;
  }
  const inkScale = INK_RENDER_WIDTH_IN_PIXELS / source.viewBox.width;
  const ink = belowThreshold(await renderSvgFile(filePath, INK_RENDER_WIDTH_IN_PIXELS), INK_LIMIT);
  return `<path fill="#000000" fill-rule="evenodd" d="${pathOf(ink, INK_EPSILON_IN_PIXELS, inkScale)}"/>`;
}

function labelMask(regionLabels: Int32Array, ink: Mask, labels: ReadonlyArray<number>): Mask {
  const wanted = new Set(labels);
  const pixels = new Uint8Array(regionLabels.length);
  for (const [index, label] of regionLabels.entries()) {
    pixels[index] = wanted.has(label) ? 1 : 0;
  }
  return { height: ink.height, pixels, width: ink.width };
}

function rankedRegions(ink: Mask): Int32Array {
  const inside = combine(interior(ink), inverse(ink));
  const { areas, count, labels } = labelComponents(inside, Connectivity.EDGES);
  const order = Array.from({ length: count - 1 }, (_label, index) => index + 1).toSorted(
    (one, other) => (areas[other] ?? 0) - (areas[one] ?? 0),
  );
  const ranks = new Int32Array(count);
  for (const [rank, label] of order.entries()) {
    ranks[label] = rank + 1;
  }
  return labels.map((label) => ranks[label] ?? 0);
}

function silhouette(ink: Mask, background: Mask): Mask {
  const closed = interior(dilate(ink, ellipseKernel(CLOSING_KERNEL_SIZE_IN_PIXELS)));
  const pixels = closed.pixels.map((value, index) => (background.pixels[index] === 1 ? 0 : value));
  const { areas, labels } = labelComponents({ ...closed, pixels }, Connectivity.EDGES_AND_CORNERS);
  return {
    height: ink.height,
    pixels: Uint8Array.from(labels, (label) =>
      label > 0 && (areas[label] ?? 0) >= MINIMUM_PART_AREA_IN_PIXELS ? 1 : 0,
    ),
    width: ink.width,
  };
}

type PathMaker = (mask: Mask, epsilon: number, pixelScale: number) => string;

export type SheetPose = {
  background: ReadonlyArray<number>;
  regions: ReadonlyArray<SheetRegion>;
  source: string;
};

type SheetRegion = { color: string; labels: ReadonlyArray<number> };
