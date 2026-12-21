import type { DrawingRegion } from '#source/drawing-data';
import { listAt, numberAt, textAt, valueAt } from '#source/json-values';

export const ERASER_INDEX = -1;

export enum PaintMode {
  BY_NUMBER = 'by-number',
  FREE = 'free',
}

export function coveredRatio(
  regions: ReadonlyArray<DrawingRegion>,
  colors: ReadonlyMap<number, number>,
): number {
  let partCount = 0;
  let paintedCount = 0;
  for (const [index, { label, number }] of regions.entries()) {
    if (label == null || number === 0) {
      continue;
    }
    const color = colors.get(index + 1);
    partCount += 1;
    paintedCount += Number(color != null && color !== ERASER_INDEX);
  }
  return Math.min(1, paintedCount / Math.max(1, partCount));
}

export function drawingProgressOf(value: unknown): DrawingProgress | null {
  const paintedRatio = numberAt(value, ['paintedRatio']);
  if (paintedRatio == null) {
    return null;
  }
  const freeRatio = numberAt(value, ['freeRatio']);
  const lastMode = Object.values(PaintMode).find((mode) => mode === valueAt(value, ['lastMode']));
  return {
    freeColors: regionColorsAt(value, 'freeColors'),
    ...(freeRatio == null ? {} : { freeRatio }),
    ...(lastMode == null ? {} : { lastMode }),
    lastPaintedAt: numberAt(value, ['lastPaintedAt']) ?? 0,
    numberColors: regionColorsAt(value, 'numberColors'),
    paintedRatio,
    spentInMilliseconds: numberAt(value, ['spentInMilliseconds']) ?? 0,
    thumbnailUrl: textAt(value, ['thumbnailUrl']),
  };
}

export function hasPaint(progress?: SavedProgress): boolean {
  return progress != null && (progress.paintedRatio > 0 || (progress.freeRatio ?? 0) > 0);
}

export function isFinished(progress?: SavedProgress): boolean {
  return progress != null && (progress.paintedRatio >= 1 || (progress.freeRatio ?? 0) >= 1);
}

export function paintModeOf(text?: string): PaintMode {
  return Object.values(PaintMode).find((mode) => mode === text) ?? PaintMode.BY_NUMBER;
}

export function savedMode(progress?: SavedProgress): PaintMode {
  if (progress?.lastMode != null) {
    return progress.lastMode;
  }
  const hasFreeColor = progress?.freeColors.some(([, color]) => color !== ERASER_INDEX) ?? false;
  return hasFreeColor && progress?.paintedRatio === 0 ? PaintMode.FREE : PaintMode.BY_NUMBER;
}

export function shownRatio(progress?: SavedProgress): number {
  if (progress == null) {
    return 0;
  }
  switch (savedMode(progress)) {
    case PaintMode.BY_NUMBER:
      return progress.paintedRatio;
    case PaintMode.FREE:
      return progress.freeRatio ?? 0;
  }
}

function regionColorsAt(value: unknown, key: string): ReadonlyArray<RegionColor> {
  const colors: RegionColor[] = [];
  for (const pair of listAt(value, [key])) {
    const entries: ReadonlyArray<unknown> = Array.isArray(pair) ? pair : [];
    const [region, color] = entries;
    if (typeof region !== 'number' || typeof color !== 'number') {
      continue;
    }
    colors.push([region, color]);
  }
  return colors;
}

export type DrawingProgress = ProgressDetails & SavedProgress;

type ProgressDetails = {
  lastPaintedAt: number;
  spentInMilliseconds: number;
  thumbnailUrl: string | null;
};

type RegionColor = readonly [number, number];

export type SavedProgress = {
  freeColors: ReadonlyArray<RegionColor>;
  freeRatio?: number;
  lastMode?: PaintMode;
  numberColors: ReadonlyArray<RegionColor>;
  paintedRatio: number;
};
