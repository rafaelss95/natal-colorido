import type { ActiveDrawing } from '#scripts/game-painting-state';
import { requiredElement } from '#scripts/elements';
import { templateElement } from '#scripts/game-effects';
import { paintingState } from '#scripts/game-painting-state';
import { isDrawingDone } from '#scripts/game-regions';
import { copy } from '#source/copy';
import { PaintMode } from '#source/paint-progress';

const TOAST_DURATION_IN_MILLISECONDS = 1600;
const coach = requiredElement<HTMLElement>('[data-part="game-coach"]');
const coachSwatchTemplate = requiredElement<HTMLTemplateElement>(
  '[data-part="game-coach-swatch-template"]',
);
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const timers: CoachTimers = { toast: null };

export function endToast(): void {
  globalThis.clearTimeout(timers.toast ?? undefined);
  timers.toast = null;
  coach.toggleAttribute('data-flash', false);
  updateCoach();
}

function pointerVerbText(clickText: string, touchText: string): string {
  return mousePointerQuery.matches ? clickText : touchText;
}

export function showToast(text: string): void {
  globalThis.clearTimeout(timers.toast ?? undefined);
  coach.textContent = text;
  coach.toggleAttribute('data-flash', false);
  coach.getBoundingClientRect();
  coach.toggleAttribute('data-flash', true);
  timers.toast = globalThis.setTimeout(endToast, TOAST_DURATION_IN_MILLISECONDS);
}

export function updateCoach(): void {
  const { drawing } = paintingState;
  if (drawing == null || timers.toast != null) {
    return;
  }
  if (paintingState.isPeeking) {
    coach.textContent = copy.text.gameCoachPeek;
    return;
  }
  switch (paintingState.mode) {
    case PaintMode.BY_NUMBER:
      showNumberCoach(drawing);
      return;
    case PaintMode.FREE:
      coach.textContent = pointerVerbText(
        copy.text.gameCoachFreeClick,
        copy.text.gameCoachFreeTouch,
      );
      return;
  }
}

function showNumberCoach(drawing: ActiveDrawing): void {
  if (isDrawingDone(drawing)) {
    coach.textContent = copy.text.gameCoachDone;
    return;
  }
  const swatch = templateElement(coachSwatchTemplate);
  const entry = drawing.data.palette.find(
    (candidate) => candidate.number === paintingState.selectedNumber,
  );
  const number = swatch?.querySelector('[data-part="game-coach-swatch-number"]');
  if (swatch == null || number == null) {
    return;
  }
  swatch.style.setProperty('--swatch-color', entry?.color ?? '');
  number.textContent = String(
    drawing.shownNumbers.get(paintingState.selectedNumber) ?? paintingState.selectedNumber,
  );
  coach.replaceChildren(
    pointerVerbText(copy.text.gameCoachNumberClick, copy.text.gameCoachNumberTouch),
    ' ',
    swatch,
  );
}

type CoachTimers = { toast: ReturnType<typeof globalThis.setTimeout> | null };
