import type { ActiveDrawing } from '#scripts/game-painting-state';
import type { DrawingProgress } from '#scripts/game-storage';
import { paintingState } from '#scripts/game-painting-state';
import { thumbnailUrl } from '#scripts/game-sheet';
import { saveDrawingProgress } from '#scripts/game-storage';
import { ERASER_INDEX, PaintMode, coveredRatio } from '#source/paint-progress';

export function persist(drawing: ActiveDrawing): void {
  const now = Date.now();
  drawing.spentInMilliseconds += now - drawing.since;
  drawing.since = now;
  const paintedRatio = coveredRatio(drawing.data.regions, drawing.numberColors);
  const isPainted =
    paintingState.mode === PaintMode.FREE
      ? [...drawing.freeColors.values()].some((color) => color !== ERASER_INDEX)
      : paintedRatio > 0;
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
