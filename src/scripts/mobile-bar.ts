import { isHidden, requiredElement } from '#scripts/elements';

const EDGE_TOLERANCE_IN_PIXELS = 1;
const LEAVING_STATE = 'leaving';
const THRESHOLD_STEP_COUNT = 100;
const bar = requiredElement('[data-part="mobile-bar"]', HTMLElement);
const heroBuyButton = document.querySelector<HTMLElement>(
  '[data-part="hero"] [data-part="buy-button"]',
);
const motionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);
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

function hideBarAtTop(button: HTMLElement): void {
  const isAtTop = scroller.scrollTop < 1;
  if (isAtTop && isShown() && isWhole(button)) {
    hideBar();
  }
}

function isShown(): boolean {
  return !isHidden(bar) && bar.dataset.state !== LEAVING_STATE;
}

function isWhole(button: HTMLElement): boolean {
  const top = settledTop(button) - scroller.scrollTop;
  const viewTop = settledTop(scroller);
  return (
    top >= viewTop - EDGE_TOLERANCE_IN_PIXELS &&
    top + button.offsetHeight <= viewTop + scroller.offsetHeight + EDGE_TOLERANCE_IN_PIXELS
  );
}

function keepRoomForBar(): void {
  const heightInPixels = isShown() ? bar.offsetHeight : 0;
  document.documentElement.style.setProperty('--mobile-bar-height', `${String(heightInPixels)}px`);
}

function settledTop(element: HTMLElement): number {
  let top = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement) {
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return top;
}

function showBar(): void {
  delete bar.dataset.state;
  bar.hidden = false;
  keepRoomForBar();
}

if (heroBuyButton != null) {
  new IntersectionObserver(
    () => {
      if (isShown()) {
        hideBarAtTop(heroBuyButton);
      } else if (!isWhole(heroBuyButton)) {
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
}
new ResizeObserver(keepRoomForBar).observe(bar);
