import { closestTo, pixels, requiredElement } from '#scripts/elements';
import { isOverLightBackdrop } from '#scripts/tooltip-backdrop';

const HALF_RATIO = 0.5;
const TOOLTIP_GAP_IN_PIXELS = 8;
const palette = requiredElement('[data-part="game-palette"]', HTMLElement);
const tooltip = requiredElement('[data-part="game-swatch-tooltip"]', HTMLElement);
const TARGET_SELECTOR = '[data-part="game-free-swatch"], [data-part="game-swatch"]';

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

function showTooltip(target: HTMLElement): void {
  const box = layoutBox(target);
  tooltip.textContent = target.dataset.colorName ?? target.getAttribute('aria-label');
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

function tooltipTarget(event: Event): HTMLElement | null {
  const target = closestTo(event, TARGET_SELECTOR);
  if (target == null) {
    return null;
  }
  return getComputedStyle(target).getPropertyValue('--tooltip-shown').trim() === '1'
    ? target
    : null;
}

palette.addEventListener('click', (event) => {
  const target = tooltipTarget(event);
  if (tooltip.dataset.shown == null || target == null) {
    return;
  }
  showTooltip(target);
});
palette.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') {
    return;
  }
  const target = tooltipTarget(event);
  if (target == null) {
    hideTooltip();
    return;
  }
  showTooltip(target);
});
palette.addEventListener('pointerleave', hideTooltip);
palette.addEventListener('scroll', hideTooltip, { capture: true, passive: true });
