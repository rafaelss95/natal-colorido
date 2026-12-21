import type { DrawingRegion } from '#source/drawing-data';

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

export function hasPaint(progress?: SavedProgress): boolean {
  return progress != null && (progress.paintedRatio > 0 || (progress.freeRatio ?? 0) > 0);
}

export function isFinished(progress?: SavedProgress): boolean {
  return progress != null && (progress.paintedRatio >= 1 || (progress.freeRatio ?? 0) >= 1);
}

export function paintModeOf(text: string | undefined): PaintMode {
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

type RegionColor = readonly [number, number];

export type SavedProgress = {
  freeColors: ReadonlyArray<RegionColor>;
  freeRatio?: number;
  lastMode?: PaintMode;
  numberColors: ReadonlyArray<RegionColor>;
  paintedRatio: number;
};
