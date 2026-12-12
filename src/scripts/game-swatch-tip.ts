import { requiredElement } from '#scripts/elements.ts';

const HALF_RATIO = 0.5;
const TIP_GAP_IN_PIXELS = 8;
const swatchSelector = '[data-part="game-swatch"], [data-part="game-free-swatch"]';
const palette = requiredElement<HTMLElement>('[data-part="game-palette"]');
const tip = requiredElement<HTMLElement>('[data-part="game-swatch-tip"]');

function hideTip(): void {
  delete tip.dataset.shown;
}

function showTip(swatch: HTMLElement): void {
  const label = swatch.getAttribute('aria-label');
  if (label == null) {
    hideTip();
    return;
  }
  const paletteBox = palette.getBoundingClientRect();
  const swatchBox = swatch.getBoundingClientRect();
  const left = swatchBox.left + swatchBox.width * HALF_RATIO - paletteBox.left;
  const top = swatchBox.top - paletteBox.top - TIP_GAP_IN_PIXELS;
  tip.textContent = label;
  tip.style.setProperty('--tip-left', `${String(left)}px`);
  tip.style.setProperty('--tip-top', `${String(top)}px`);
  tip.dataset.shown = '';
}

palette.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
    return;
  }
  const swatch = event.target.closest<HTMLElement>(swatchSelector);
  if (swatch == null) {
    hideTip();
    return;
  }
  showTip(swatch);
});
palette.addEventListener('pointerleave', hideTip);
palette.addEventListener('scroll', hideTip, { capture: true, passive: true });
