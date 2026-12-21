import type { ActiveDrawing } from '#scripts/game-painting-state';
import type { DrawingProgress } from '#source/paint-progress';
import { paintingState } from '#scripts/game-painting-state';
import { thumbnailUrl } from '#scripts/game-sheet';
import { saveDrawingProgress } from '#scripts/game-storage';
import { ERASER_INDEX, PaintMode, coveredRatio } from '#source/paint-progress';

export function persist(drawing: ActiveDrawing): void {
  const now = Date.now();
  drawing.spentInMilliseconds += now - drawing.since;
  drawing.since = now;
  const paintedRatio = coveredRatio(drawing.data.regions, drawing.numberColors);
  const isPainted = hasModePaint(drawing, paintedRatio);
  const progress: DrawingProgress = {
    freeColors: [...drawing.freeColors],
    freeRatio: coveredRatio(drawing.data.regions, drawing.freeColors),
    lastMode: paintingState.mode,
    lastPaintedAt: now,
    numberColors: [...drawing.numberColors],
    paintedRatio,
    spentInMilliseconds: drawing.spentInMilliseconds,
    thumbnailUrl: isPainted ? thumbnailUrl() : null,
  };
  saveDrawingProgress(drawing.id, progress);
}

function hasModePaint(drawing: ActiveDrawing, paintedRatio: number): boolean {
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      return paintedRatio > 0;
    case PaintMode.FREE:
      return [...drawing.freeColors.values()].some((color) => color !== ERASER_INDEX);
  }
}
