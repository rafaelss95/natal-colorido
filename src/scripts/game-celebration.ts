import type { ActiveDrawing } from '#scripts/game-painting-state';
import { requiredElement } from '#scripts/elements';
import { showConfetti } from '#scripts/game-effects';
import { drawSnapshot } from '#scripts/game-sheet';
import { gameDoneSummary } from '#source/copy';
import { DrawingLevel, gameDrawings } from '#source/game-drawings';

const MILLISECONDS_PER_MINUTE_COUNT = 60_000;
const doneDialog = requiredElement('[data-part="game-done"]', HTMLDialogElement);
const doneImage = requiredElement('[data-part="game-done-image"]', HTMLCanvasElement);
const doneLevel = requiredElement('[data-part="game-done-level"]', HTMLElement);
const doneName = requiredElement('[data-part="game-done-name"]', HTMLElement);
const doneSummary = requiredElement('[data-part="game-done-summary"]', HTMLElement);
const title = requiredElement('[data-part="game-title"]', HTMLElement);

export function celebrate(drawing: ActiveDrawing): void {
  const minuteCount = Math.max(
    1,
    Math.round(drawing.clock.spentInMilliseconds / MILLISECONDS_PER_MINUTE_COUNT),
  );
  doneSummary.textContent = gameDoneSummary(minuteCount);
  doneName.textContent = title.textContent;
  doneLevel.dataset.level =
    gameDrawings.find(({ id }) => id === drawing.id)?.level ?? DrawingLevel.SIMPLE;
  drawSnapshot(doneImage);
  showConfetti();
  doneDialog.showModal();
  doneDialog.focus();
}

export function closeCelebration(): void {
  doneDialog.close();
}

requiredElement('[data-part="game-done-view"]', HTMLButtonElement).addEventListener(
  'click',
  closeCelebration,
);
