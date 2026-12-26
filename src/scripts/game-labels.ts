import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { ActiveDrawing } from '#scripts/game-painting-state';
import { requiredElement } from '#scripts/elements';
import { paintingState } from '#scripts/game-painting-state';

const LABEL_SCALE_NUMBER = 0.85;
const labels = requiredElement('[data-part="game-labels"]', SVGSVGElement);
const labelTemplate = requiredElement('[data-part="game-label-template"]', HTMLTemplateElement);

export function markLabelPainted(region: number): void {
  labels.querySelector(`[data-region="${String(region)}"]`)?.toggleAttribute('data-painted', true);
}

export function markLabels(drawing: ActiveDrawing): void {
  for (const label of labels.querySelectorAll<SVGTextElement>('text')) {
    const region = numberFrom(label.dataset.region);
    label.toggleAttribute('data-painted', drawing.numberColors.has(region));
    label.toggleAttribute(
      'data-current',
      numberFrom(label.dataset.number) === paintingState.selectedNumber,
    );
  }
}

export function renderLabels(drawing: ActiveDrawing): void {
  const textElements: SVGTextElement[] = [];
  for (const [position, region] of drawing.data.regions.entries()) {
    const label = labelTemplate.content.querySelector('text')?.cloneNode(true);
    if (region.label == null || region.number === 0 || !(label instanceof SVGTextElement)) {
      continue;
    }
    label.dataset.region = String(position + 1);
    label.dataset.number = String(region.number);
    label.setAttribute('x', String(region.label.column));
    label.setAttribute('y', String(region.label.row));
    label.setAttribute('font-size', (region.label.size * LABEL_SCALE_NUMBER).toFixed(1));
    label.textContent = String(drawing.shownNumbers.get(region.number) ?? region.number);
    textElements.push(label);
  }
  labels.replaceChildren(...textElements);
}
