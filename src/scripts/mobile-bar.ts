import { requiredElement } from '#scripts/elements';

const FLOATING_POSITION = 'floating';
const FULLY_VISIBLE_RATIO = 1;
const LEAVING_STATE = 'leaving';
const THRESHOLD_STEP_COUNT = 100;
const bar = requiredElement<HTMLElement>('[data-part="mobile-bar"]');
const heroBuyButton = document.querySelector('[data-part="hero"] [data-part="buy-button"]');
const motionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const notice = requiredElement<HTMLElement>('[data-part="cookie-banner"]');
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const visibilityThresholds = Array.from(
  { length: THRESHOLD_STEP_COUNT + 1 },
  (_value, index) => index / THRESHOLD_STEP_COUNT,
);

function dockBar(): void {
  delete bar.dataset.position;
  revealBar();
}

function floatBar(): void {
  bar.dataset.position = FLOATING_POSITION;
  revealBar();
}

function hideBar(): void {
  if (motionQuery.matches) {
    bar.hidden = true;
    return;
  }
  bar.dataset.state = LEAVING_STATE;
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
  if (isAtTop && notice.hidden && isShown() && isWholeWithoutBar(button)) {
    hideBar();
  }
}

function isFloating(): boolean {
  return bar.dataset.position === FLOATING_POSITION;
}

function isShown(): boolean {
  return !bar.hidden && bar.dataset.state !== LEAVING_STATE;
}

function isWholeWithoutBar(button: Element): boolean {
  const { bottom, top } = button.getBoundingClientRect();
  const viewBox = scroller.getBoundingClientRect();
  const coveredHeight = isFloating() ? 0 : bar.offsetHeight;
  return top >= viewBox.top && bottom <= viewBox.bottom + coveredHeight;
}

function keepRoomForBar(): void {
  const heightInPixels = isFloating() ? bar.offsetHeight : 0;
  scroller.style.setProperty('--floating-bar-height', `${String(heightInPixels)}px`);
}

function revealBar(): void {
  delete bar.dataset.state;
  bar.hidden = false;
}

if (heroBuyButton != null) {
  new IntersectionObserver(
    (entries) => {
      const isHeroButtonWhole = (entries.at(-1)?.intersectionRatio ?? 0) >= FULLY_VISIBLE_RATIO;
      if (isShown()) {
        hideBarAtTop(heroBuyButton);
      } else if (!notice.hidden || (!isHeroButtonWhole && scroller.scrollTop === 0)) {
        dockBar();
      } else if (!isHeroButtonWhole) {
        floatBar();
      }
    },
    { threshold: visibilityThresholds },
  ).observe(heroBuyButton);
  new MutationObserver(() => {
    if (!notice.hidden) {
      dockBar();
      return;
    }
    hideBarAtTop(heroBuyButton);
  }).observe(notice, { attributeFilter: ['hidden'] });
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
