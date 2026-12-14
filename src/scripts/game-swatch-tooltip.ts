import { pixels, requiredElement } from '#scripts/elements';
import { isOverLightBackdrop } from '#scripts/tooltip-backdrop';

const HALF_RATIO = 0.5;
const TOOLTIP_GAP_IN_PIXELS = 8;
const palette = requiredElement<HTMLElement>('[data-part="game-palette"]');
const tooltip = requiredElement<HTMLElement>('[data-part="game-swatch-tooltip"]');
const targetSelector = [
  '[data-part="game-complete"]',
  '[data-part="game-free-swatch"]',
  '[data-part="game-peek-button"]',
  '[data-part="game-restart-open"]',
  '[data-part="game-swatch"]',
].join(', ');

function hideTooltip(): void {
  delete tooltip.dataset.shown;
}

function layoutBox(target: HTMLElement): DOMRect {
  const parent = target.offsetParent;
  const parentBox = parent?.getBoundingClientRect() ?? new DOMRect();
  const parentBorderLeft = parent?.clientLeft ?? 0;
  const parentBorderTop = parent?.clientTop ?? 0;
  return new DOMRect(
    parentBox.left + parentBorderLeft + target.offsetLeft,
    parentBox.top + parentBorderTop + target.offsetTop,
    target.offsetWidth,
    target.offsetHeight,
  );
}

function shownText(target: HTMLElement): string {
  for (const text of target.querySelectorAll('.game-painting-tool-text')) {
    if (text.getClientRects().length > 0 && getComputedStyle(text).visibility === 'visible') {
      return text.textContent.trim();
    }
  }
  return '';
}

function showTooltip(target: HTMLElement): void {
  const label = target.dataset.colorName ?? target.getAttribute('aria-label') ?? shownText(target);
  if (label.length === 0) {
    hideTooltip();
    return;
  }
  const box = layoutBox(target);
  tooltip.textContent = label;
  tooltip.style.setProperty('--tooltip-bottom-y', pixels(box.bottom + TOOLTIP_GAP_IN_PIXELS));
  tooltip.style.setProperty('--tooltip-center-x', pixels(box.left + box.width * HALF_RATIO));
  const tooltipBox = tooltip.getBoundingClientRect();
  const placedBox = new DOMRect(
    box.left + (box.width - tooltipBox.width) * HALF_RATIO,
    box.bottom + TOOLTIP_GAP_IN_PIXELS,
    tooltipBox.width,
    tooltipBox.height,
  );
  tooltip.dataset.backdrop = isOverLightBackdrop(placedBox, target) ? 'light' : 'dark';
  tooltip.dataset.shown = '';
}

function tooltipTarget(element: Element): HTMLElement | null {
  const target = element.closest<HTMLElement>(targetSelector);
  if (target == null) {
    return null;
  }
  return getComputedStyle(target).getPropertyValue('--tooltip-shown').trim() === '1'
    ? target
    : null;
}

palette.addEventListener('click', (event) => {
  if (tooltip.dataset.shown == null || !(event.target instanceof Element)) {
    return;
  }
  const target = tooltipTarget(event.target);
  if (target == null) {
    return;
  }
  showTooltip(target);
});
palette.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
    return;
  }
  const target = tooltipTarget(event.target);
  if (target == null) {
    hideTooltip();
    return;
  }
  showTooltip(target);
});
palette.addEventListener('pointerleave', hideTooltip);
palette.addEventListener('scroll', hideTooltip, { capture: true, passive: true });
