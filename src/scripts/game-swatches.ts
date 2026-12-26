import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import { requiredElement } from '#scripts/elements';
import { templateElement } from '#scripts/game-effects';
import { paintingState } from '#scripts/game-painting-state';
import { isColorDone } from '#scripts/game-regions';
import { colorNameText } from '#source/color-name';
import { gameColorNameLabel } from '#source/copy';
import { PaintMode } from '#source/paint-progress';

const SWATCH_ENTRANCE_IN_MILLISECONDS = 900;
const freeSwatches = requiredElement('[data-part="game-free-swatches"]', HTMLElement);
export const freeSwatchButtons = [
  ...freeSwatches.querySelectorAll<HTMLButtonElement>('[data-part="game-free-swatch"]'),
];
export const numberSwatches = requiredElement('[data-part="game-number-swatches"]', HTMLElement);
const peekButton = requiredElement('[data-part="game-peek-button"]', HTMLButtonElement);
const swatchTemplate = requiredElement('[data-part="game-swatch-template"]', HTMLTemplateElement);

export function enterSwatches(): void {
  const swatches = [...numberSwatches.querySelectorAll('[data-part="game-swatch"]')];
  for (const swatch of swatches) {
    swatch.toggleAttribute('data-entering', true);
  }
  setTimeout(() => {
    for (const swatch of swatches) {
      swatch.toggleAttribute('data-entering', false);
    }
  }, SWATCH_ENTRANCE_IN_MILLISECONDS);
}

export function renderSwatches(): void {
  const { drawing } = paintingState;
  freeSwatches.hidden = paintingState.mode !== PaintMode.FREE;
  numberSwatches.hidden = paintingState.mode !== PaintMode.BY_NUMBER;
  peekButton.hidden = paintingState.mode !== PaintMode.BY_NUMBER;
  for (const button of freeSwatchButtons) {
    button.setAttribute(
      'aria-pressed',
      String(numberFrom(button.dataset.free) === paintingState.freeIndex),
    );
  }
  if (drawing == null) {
    return;
  }
  const swatches: HTMLElement[] = [];
  for (const entry of drawing.data.palette) {
    const shownNumber = drawing.shownNumbers.get(entry.number);
    const swatch = templateElement(swatchTemplate);
    if (shownNumber == null || swatch == null) {
      continue;
    }
    swatch.dataset.number = String(entry.number);
    swatch.style.setProperty('--swatch-color', entry.color);
    swatch.style.setProperty('--entry-index', String(swatches.length));
    swatch.setAttribute('aria-label', gameColorNameLabel(shownNumber, colorNameText(entry.name)));
    swatch.dataset.colorName = colorNameText(entry.name);
    swatch.setAttribute('aria-pressed', String(entry.number === paintingState.selectedNumber));
    swatch.toggleAttribute('data-done', isColorDone(drawing, entry.number));
    const number = swatch.querySelector('[data-part="swatch-number"]');
    if (number != null) {
      number.textContent = String(shownNumber);
    }
    swatches.push(swatch);
  }
  numberSwatches.replaceChildren(...swatches);
}

for (const button of freeSwatchButtons) {
  if (button.dataset.paint != null) {
    button.style.setProperty('--swatch-color', `var(--paint-${button.dataset.paint})`);
  }
  button.addEventListener('click', () => {
    paintingState.freeIndex = numberFrom(button.dataset.free);
    renderSwatches();
  });
}
