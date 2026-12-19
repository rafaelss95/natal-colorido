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

function floatBar(): void {
  bar.dataset.position = FLOATING_POSITION;
  revealBar();
  scroller.style.setProperty('--floating-bar-height', `${String(bar.offsetHeight)}px`);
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

function isShown(): boolean {
  return !bar.hidden && bar.dataset.state !== LEAVING_STATE;
}

function isWholeWithoutBar(button: Element): boolean {
  const { bottom, top } = button.getBoundingClientRect();
  const viewBox = scroller.getBoundingClientRect();
  const coveredHeight = bar.dataset.position === FLOATING_POSITION ? 0 : bar.offsetHeight;
  return top >= viewBox.top && bottom <= viewBox.bottom + coveredHeight;
}

function revealBar(): void {
  delete bar.dataset.state;
  bar.hidden = false;
}

if (heroBuyButton != null) {
  new IntersectionObserver(
    (entries) => {
      const isHeroButtonWhole = (entries.at(-1)?.intersectionRatio ?? 0) >= FULLY_VISIBLE_RATIO;
      if (isShown() || (isHeroButtonWhole && notice.hidden)) {
        return;
      } else if (scroller.scrollTop > 0 && notice.hidden) {
        floatBar();
        return;
      }
      revealBar();
    },
    { threshold: visibilityThresholds },
  ).observe(heroBuyButton);
  new MutationObserver(() => {
    hideBarAtTop(heroBuyButton);
  }).observe(notice, { attributeFilter: ['hidden'] });
  scroller.addEventListener(
    'scroll',
    () => {
      hideBarAtTop(heroBuyButton);
    },
    { passive: true },
  );
}
