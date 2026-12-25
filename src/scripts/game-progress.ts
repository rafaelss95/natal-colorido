import type { ActiveDrawing } from '#scripts/game-painting-state';
import { paintingState } from '#scripts/game-painting-state';
import { thumbnailUrl } from '#scripts/game-sheet';
import { saveDrawingProgress } from '#scripts/game-storage';
import { ERASER_INDEX, PaintMode, coveredRatio } from '#source/paint-progress';

let isThumbnailOld = false;

export function expireThumbnail(drawing: ActiveDrawing): void {
  isThumbnailOld = drawing.freeColors.size > 0 || drawing.numberColors.size > 0;
}

export function persist(drawing: ActiveDrawing): void {
  const now = Date.now();
  saveDrawingProgress(drawing.id, {
    freeColors: [...drawing.freeColors],
    freeRatio: coveredRatio(drawing.data.regions, drawing.freeColors),
    lastMode: paintingState.mode,
    lastPaintedAt: now,
    numberColors: [...drawing.numberColors],
    paintedRatio: coveredRatio(drawing.data.regions, drawing.numberColors),
    spentInMilliseconds: drawing.clock.countUntil(now),
  });
  isThumbnailOld = true;
}

export function persistThumbnail(): void {
  const { drawing } = paintingState;
  if (drawing == null || !isThumbnailOld) {
    return;
  }
  isThumbnailOld = false;
  saveDrawingProgress(drawing.id, {
    thumbnailUrl: hasModePaint(drawing) ? thumbnailUrl(drawing) : null,
  });
}

function hasModePaint(drawing: ActiveDrawing): boolean {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      return coveredRatio(drawing.data.regions, drawing.numberColors) > 0;
    case PaintMode.FREE:
      return [...drawing.freeColors.values()].some((color) => color !== ERASER_INDEX);
  }
}
