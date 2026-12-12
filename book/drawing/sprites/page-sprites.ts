import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Mask } from '#drawing/sprites/mask.ts';
import type { Sprite } from '#drawing/sprites/sprite.ts';
import type { ViewBox } from '#drawing/sprites/svg-source.ts';
import { Color } from '#drawing/kit/color.ts';
import { formatFixed, roundToDigits } from '#drawing/kit/number-format.ts';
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
} from '#drawing/sprites/mask.ts';
import { fillPolygon } from '#drawing/sprites/polygon-fill.ts';
import { renderSvgText } from '#drawing/sprites/raster.ts';
import { inheritedGroup, readSvgSource, withoutPatterns } from '#drawing/sprites/svg-source.ts';

const PIXELS_PER_UNIT_TARGET = 1600;
const DARK_LIMIT = 140;
const CLOSING_KERNEL_SIZE_IN_PIXELS = 7;
const MINIMUM_PART_SHARE = 0.02;
const MINIMUM_CONTOUR_AREA_IN_PIXELS = 50;
const CONTOUR_EPSILON_IN_PIXELS = 1.2;
const MATRIX_DIGIT_COUNT = 6;
const TRANSLATION_DIGIT_COUNT = 4;
const backgroundPatterns = [
  /<rect x="0" y="0" width="[^"]+" height="[^"]+" fill="#ffffff" stroke="none"\/?>(?:<\/rect>)?/gsu,
  /<rect x="0" y="0" width="[^"]+" height="[^"]+" fill="#fff4e0" stroke="none"\/?>(?:<\/rect>)?/gsu,
  /<path d="M0,0C[^"]*" fill="#fff4e0"\/>/gsu,
  /<metadata>.*?<\/metadata>/gsu,
] as const;

export async function buildPageSprite(
  originals: string,
  source: PageSpriteSource,
): Promise<Sprite> {
  const patterns = [backgroundPatterns, source.drop].flat();
  const lineSource = readSvgSource(readFileSync(join(originals, source.line), 'utf8'));
  const colorSource = readSvgSource(readFileSync(join(originals, source.color), 'utf8'));
  const lineInner = inheritedGroup(lineSource, withoutPatterns(lineSource.inner, patterns));
  const colorInner = inheritedGroup(colorSource, withoutPatterns(colorSource.inner, patterns));
  const { viewBox } = lineSource;
  const scale = PIXELS_PER_UNIT_TARGET / Math.max(viewBox.width, viewBox.height);
  const pixelWidth = roundToDigits(viewBox.width * scale, 0);
  const pixelHeight = roundToDigits(viewBox.height * scale, 0);
  const image = await renderSvgText(
    renderableSvg(viewBox, lineInner, { pixelHeight, pixelWidth }),
    pixelWidth,
    pixelHeight,
  );
  const mask = silhouette(belowThreshold(image, DARK_LIMIT), source.keep, scale);
  const box = bounds(mask);
  const path = maskPath(mask, {
    epsilon: CONTOUR_EPSILON_IN_PIXELS,
    minimumArea: MINIMUM_CONTOUR_AREA_IN_PIXELS,
    mode: ContourMode.EXTERNAL,
    offsetX: viewBox.left,
    offsetY: viewBox.top,
    scale,
  });
  const clip = `<clipPath id="{id}"><path d="${path}"/></clipPath>`;
  return {
    bounds: {
      height: (box.bottom - box.top + 1) / scale,
      left: box.left / scale + viewBox.left,
      top: box.top / scale + viewBox.top,
      width: (box.right - box.left + 1) / scale,
    },
    color: `${clip}<path d="${path}" fill="${Color.CREAM}"/><g clip-path="url(#{id})"><g transform="${matrixText(source.registration)}">${colorInner}</g></g>`,
    line: `${clip}<path d="${path}" fill="${Color.WHITE}"/><g clip-path="url(#{id})">${lineInner}</g>`,
  };
}

function matrixText(registration: Registration): string {
  const values = [
    formatFixed(registration.scaleX, MATRIX_DIGIT_COUNT),
    formatFixed(registration.skewY, MATRIX_DIGIT_COUNT),
    formatFixed(registration.skewX, MATRIX_DIGIT_COUNT),
    formatFixed(registration.scaleY, MATRIX_DIGIT_COUNT),
    formatFixed(registration.translateX, TRANSLATION_DIGIT_COUNT),
    formatFixed(registration.translateY, TRANSLATION_DIGIT_COUNT),
  ];
  return `matrix(${values.join(' ')})`;
}

function renderableSvg(
  viewBox: ViewBox,
  inner: string,
  { pixelHeight, pixelWidth }: PixelSize,
): string {
  const { height, left, top, width } = viewBox;
  const box = `${String(left)} ${String(top)} ${String(width)} ${String(height)}`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(pixelWidth)}" height="${String(pixelHeight)}" viewBox="${box}">`,
    `<rect x="${String(left)}" y="${String(top)}" width="${String(width)}" height="${String(height)}" fill="${Color.WHITE}"/>`,
    inner,
    '</svg>',
  ].join('');
}

function silhouette(dark: Mask, keep: ReadonlyArray<UnitPoint> | null, scale: number): Mask {
  const closed = dilate(dark, ellipseKernel(CLOSING_KERNEL_SIZE_IN_PIXELS));
  let mask = interior(closed);
  if (keep != null) {
    const vertices = keep.map(({ unitX, unitY }) => ({
      column: roundToDigits(unitX * scale, 0),
      row: roundToDigits(unitY * scale, 0),
    }));
    mask = combine(mask, fillPolygon(mask.width, mask.height, vertices));
  }
  const { areas, count, labels } = labelComponents(mask, Connectivity.EDGES_AND_CORNERS);
  if (count <= 1) {
    return mask;
  }
  const largestArea = Math.max(...areas.slice(1));
  const pixels = new Uint8Array(mask.pixels.length);
  for (const [index, label] of labels.entries()) {
    pixels[index] = label > 0 && (areas[label] ?? 0) >= largestArea * MINIMUM_PART_SHARE ? 1 : 0;
  }
  return { height: mask.height, pixels, width: mask.width };
}

export type PageSpriteSource = {
  color: string;
  drop: ReadonlyArray<RegExp>;
  keep: ReadonlyArray<UnitPoint> | null;
  line: string;
  registration: Registration;
};

type PixelSize = { pixelHeight: number; pixelWidth: number };

type Registration = {
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  translateX: number;
  translateY: number;
};

type UnitPoint = { unitX: number; unitY: number };
