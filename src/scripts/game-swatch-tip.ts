import { requiredElement } from '#scripts/elements.ts';

const HALF_RATIO = 0.5;
const TIP_GAP_IN_PIXELS = 8;
const palette = requiredElement<HTMLElement>('[data-part="game-palette"]');
const tip = requiredElement<HTMLElement>('[data-part="game-swatch-tip"]');
const targetSelector = [
  '[data-part="game-free-swatch"]',
  '[data-part="game-peek-button"]',
  '[data-part="game-restart-open"]',
  '[data-part="game-swatch"]',
].join(', ');

function hideTip(): void {
  delete tip.dataset.shown;
}

function pixels(value: number): string {
  return `${String(value)}px`;
}

function shownText(target: HTMLElement): string {
  for (const text of target.querySelectorAll('.tool-text')) {
    if (text.getClientRects().length > 0) {
      return text.textContent.trim();
    }
  }
  return '';
}

function showTip(target: HTMLElement): void {
  const label = target.getAttribute('aria-label') ?? shownText(target);
  if (label.length === 0) {
    hideTip();
    return;
  }
  const box = target.getBoundingClientRect();
  tip.textContent = label;
  tip.style.setProperty('--tip-bottom-y', pixels(box.bottom + TIP_GAP_IN_PIXELS));
  tip.style.setProperty('--tip-center-x', pixels(box.left + box.width * HALF_RATIO));
  tip.style.setProperty('--tip-middle-y', pixels(box.top + box.height * HALF_RATIO));
  tip.style.setProperty('--tip-start-x', pixels(box.left - TIP_GAP_IN_PIXELS));
  tip.style.setProperty('--tip-top-y', pixels(box.top - TIP_GAP_IN_PIXELS));
  tip.dataset.side = getComputedStyle(target).getPropertyValue('--tip-side').trim();
  tip.dataset.shown = '';
}

function tipTarget(element: Element): HTMLElement | null {
  const target = element.closest<HTMLElement>(targetSelector);
  if (target == null) {
    return null;
  }
  return getComputedStyle(target).getPropertyValue('--tip-shown').trim() === '1' ? target : null;
}

palette.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
    return;
  }
  const target = tipTarget(event.target);
  if (target == null) {
    hideTip();
    return;
  }
  showTip(target);
});
palette.addEventListener('pointerleave', hideTip);
palette.addEventListener('scroll', hideTip, { capture: true, passive: true });
