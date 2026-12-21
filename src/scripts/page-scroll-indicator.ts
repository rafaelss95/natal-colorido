import { pixels } from '#scripts/elements';
import { scrollThumb } from '#source/scroll-thumb';

const FADE_DELAY_IN_MILLISECONDS = 900;

for (const indicator of document.querySelectorAll<HTMLElement>(
  '[data-part="page-scroll-indicator"]',
)) {
  followScroller(indicator);
}

function followScroller(indicator: HTMLElement): void {
  const scroller = indicator.parentElement;
  const footer = scroller?.querySelector<HTMLElement>('[data-part="footer"]');
  if (scroller == null || footer == null) {
    return;
  }
  const timers: IndicatorTimers = { fade: null, frame: 0 };
  scroller.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(timers.frame);
      timers.frame = requestAnimationFrame(() => {
        showThumb(indicator, scroller, footer, timers);
      });
    },
    { passive: true },
  );
}

function showThumb(
  indicator: HTMLElement,
  scroller: HTMLElement,
  footer: HTMLElement,
  timers: IndicatorTimers,
): void {
  const footerTop =
    footer.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  const thumb = scrollThumb({
    contentHeight: scroller.scrollHeight,
    footerHeight: scroller.scrollHeight - footerTop,
    scrollTop: scroller.scrollTop,
    viewportHeight: scroller.clientHeight,
  });
  if (thumb == null) {
    return;
  }
  indicator.style.setProperty('--page-scroll-thumb-offset', pixels(thumb.offset));
  indicator.style.setProperty('--page-scroll-thumb-size', pixels(thumb.size));
  indicator.toggleAttribute('data-scrolling', true);
  if (timers.fade != null) {
    clearTimeout(timers.fade);
  }
  timers.fade = globalThis.setTimeout(() => {
    indicator.toggleAttribute('data-scrolling', false);
  }, FADE_DELAY_IN_MILLISECONDS);
}

type IndicatorTimers = { fade: ReturnType<typeof setTimeout> | null; frame: number };
