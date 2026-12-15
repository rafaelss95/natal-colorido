const FULLY_VISIBLE_RATIO = 1;
const leavingState = 'leaving';
const barMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const bar = document.querySelector<HTMLElement>('[data-part="mobile-bar"]');
const heroBuyButton = document.querySelector('[data-part="hero"] [data-part="buy-button"]');

function hideBar(element: HTMLElement): void {
  if (element.hidden || element.dataset.state === leavingState) {
    return;
  }
  if (barMotionQuery.matches) {
    element.hidden = true;
    return;
  }
  element.dataset.state = leavingState;
  element.addEventListener(
    'animationend',
    () => {
      if (element.dataset.state !== leavingState) {
        return;
      }
      delete element.dataset.state;
      element.hidden = true;
    },
    { once: true },
  );
}

function showBar(element: HTMLElement): void {
  delete element.dataset.state;
  element.hidden = false;
}

if (bar != null && heroBuyButton != null) {
  new IntersectionObserver(
    ([entry]) => {
      if ((entry?.intersectionRatio ?? 0) >= FULLY_VISIBLE_RATIO) {
        hideBar(bar);
        return;
      }
      showBar(bar);
    },
    { threshold: [0, FULLY_VISIBLE_RATIO] },
  ).observe(heroBuyButton);
}
