import type { ActiveDrawing } from '#scripts/game-painting-state';
import { requiredElement } from '#scripts/elements';
import { showConfetti } from '#scripts/game-effects';
import { drawSnapshot } from '#scripts/game-sheet';
import { gameDoneSummary } from '#source/copy';
import { DrawingLevel, gameDrawings } from '#source/game-drawings';

const MILLISECONDS_PER_MINUTE_COUNT = 60_000;
const doneDialog = requiredElement<HTMLDialogElement>('[data-part="game-done"]');
const doneImage = requiredElement<HTMLCanvasElement>('[data-part="game-done-image"]');
const doneLevel = requiredElement<HTMLElement>('[data-part="game-done-level"]');
const doneName = requiredElement<HTMLElement>('[data-part="game-done-name"]');
const doneSummary = requiredElement<HTMLElement>('[data-part="game-done-summary"]');
const title = requiredElement<HTMLElement>('[data-part="game-title"]');

export function celebrate(drawing: ActiveDrawing): void {
  const minuteCount = Math.max(
    1,
    Math.round(drawing.spentInMilliseconds / MILLISECONDS_PER_MINUTE_COUNT),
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

requiredElement<HTMLButtonElement>('[data-part="game-done-view"]').addEventListener(
  'click',
  closeCelebration,
);
