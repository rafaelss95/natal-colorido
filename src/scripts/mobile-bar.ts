import { requiredElement } from '#scripts/elements';

const FULLY_VISIBLE_RATIO = 1;
const LEAVING_STATE = 'leaving';
const THRESHOLD_STEP_COUNT = 100;
const bar = requiredElement<HTMLElement>('[data-part="mobile-bar"]');
const heroBuyButton = document.querySelector('[data-part="hero"] [data-part="buy-button"]');
const motionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const visibilityThresholds = Array.from(
  { length: THRESHOLD_STEP_COUNT + 1 },
  (_value, index) => index / THRESHOLD_STEP_COUNT,
);

function hideBar(): void {
  if (motionQuery.matches) {
    bar.hidden = true;
    keepRoomForBar();
    return;
  }
  bar.dataset.state = LEAVING_STATE;
  keepRoomForBar();
  bar.addEventListener(
    'animationend',
    () => {
      if (bar.dataset.state !== LEAVING_STATE) {
        return;
      }
      delete bar.dataset.state;
      bar.hidden = true;
    },
    { once: true },
  );
}

function hideBarAtTop(button: Element): void {
  const isAtTop = scroller.scrollTop < 1;
  if (isAtTop && isShown() && isWhole(button)) {
    hideBar();
  }
}

function isShown(): boolean {
  return !bar.hidden && bar.dataset.state !== LEAVING_STATE;
}

function isWhole(button: Element): boolean {
  const { bottom, top } = button.getBoundingClientRect();
  const viewBox = scroller.getBoundingClientRect();
  return top >= viewBox.top && bottom <= viewBox.bottom;
}

function keepRoomForBar(): void {
  const heightInPixels = isShown() ? bar.offsetHeight : 0;
  document.documentElement.style.setProperty('--mobile-bar-height', `${String(heightInPixels)}px`);
}

function showBar(): void {
  delete bar.dataset.state;
  bar.hidden = false;
  keepRoomForBar();
}

if (heroBuyButton != null) {
  new IntersectionObserver(
    (entries) => {
      const isHeroButtonWhole = (entries.at(-1)?.intersectionRatio ?? 0) >= FULLY_VISIBLE_RATIO;
      if (isShown()) {
        hideBarAtTop(heroBuyButton);
      } else if (!isHeroButtonWhole) {
        showBar();
      }
    },
    { threshold: visibilityThresholds },
  ).observe(heroBuyButton);
  scroller.addEventListener(
    'scroll',
    () => {
      hideBarAtTop(heroBuyButton);
    },
    { passive: true },
  );
  requiredElement('[data-part="hero"]').addEventListener('animationend', () => {
    hideBarAtTop(heroBuyButton);
  });
}
new ResizeObserver(keepRoomForBar).observe(bar);
