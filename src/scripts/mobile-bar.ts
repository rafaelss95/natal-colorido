const FULLY_VISIBLE_RATIO = 1;
const THRESHOLD_STEP_COUNT = 100;
const LEAVING_STATE = 'leaving';
const barMotionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const bar = document.querySelector<HTMLElement>('[data-part="mobile-bar"]');
const heroBuyButton = document.querySelector('[data-part="hero"] [data-part="buy-button"]');
const notice = document.querySelector<HTMLElement>('[data-part="cookie-banner"]');
const visibilityThresholds = Array.from(
  { length: THRESHOLD_STEP_COUNT + 1 },
  (_value, index) => index / THRESHOLD_STEP_COUNT,
);

function hideBar(element: HTMLElement): void {
  if (element.hidden || element.dataset.state === LEAVING_STATE) {
    return;
  }
  if (barMotionQuery.matches) {
    element.hidden = true;
    return;
  }
  element.dataset.state = LEAVING_STATE;
  element.addEventListener(
    'animationend',
    () => {
      if (element.dataset.state !== LEAVING_STATE) {
        return;
      }
      delete element.dataset.state;
      element.hidden = true;
    },
    { once: true },
  );
}

function isCutOnlyByBar(entry: IntersectionObserverEntry, element: HTMLElement): boolean {
  const { boundingClientRect, intersectionRect, isIntersecting } = entry;
  if (element.hidden || !isIntersecting) {
    return false;
  }
  return (
    boundingClientRect.top >= intersectionRect.top &&
    boundingClientRect.bottom <= intersectionRect.bottom + element.getBoundingClientRect().height
  );
}

function showBar(element: HTMLElement): void {
  delete element.dataset.state;
  element.hidden = false;
}

function isNoticeOpen(): boolean {
  return notice != null && !notice.hidden;
}

if (bar != null && heroBuyButton != null) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (isNoticeOpen()) {
        hideBar(bar);
        return;
      }
      if (
        entry != null &&
        (entry.intersectionRatio >= FULLY_VISIBLE_RATIO || isCutOnlyByBar(entry, bar))
      ) {
        hideBar(bar);
        return;
      }
      showBar(bar);
    },
    { threshold: visibilityThresholds },
  );
  observer.observe(heroBuyButton);
  if (notice != null) {
    new MutationObserver(() => {
      if (isNoticeOpen()) {
        hideBar(bar);
        return;
      }
      observer.unobserve(heroBuyButton);
      observer.observe(heroBuyButton);
    }).observe(notice, { attributeFilter: ['hidden'], attributes: true });
  }
}
