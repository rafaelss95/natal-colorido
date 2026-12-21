import { pixels } from '#scripts/elements';
import { scrollThumb } from '#source/scroll-thumb';

const FADE_DELAY_IN_MILLISECONDS = 900;

class ScrollIndicator {
  #fadeTimer: ReturnType<typeof setTimeout> | null = null;
  readonly #footer: HTMLElement;
  #frame = 0;
  readonly #indicator: HTMLElement;
  readonly #scroller: HTMLElement;

  constructor(indicator: HTMLElement, scroller: HTMLElement, footer: HTMLElement) {
    this.#footer = footer;
    this.#indicator = indicator;
    this.#scroller = scroller;
  }

  follow(): void {
    this.#scroller.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(this.#frame);
        this.#frame = requestAnimationFrame(() => {
          this.#showThumb();
        });
      },
      { passive: true },
    );
  }

  #showThumb(): void {
    const scroller = this.#scroller;
    const footerTop =
      this.#footer.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    const thumb = scrollThumb({
      contentHeight: scroller.scrollHeight,
      footerHeight: scroller.scrollHeight - footerTop,
      scrollTop: scroller.scrollTop,
      viewportHeight: scroller.clientHeight,
    });
    if (thumb == null) {
      return;
    }
    this.#indicator.style.setProperty('--page-scroll-thumb-offset', pixels(thumb.offset));
    this.#indicator.style.setProperty('--page-scroll-thumb-size', pixels(thumb.size));
    this.#indicator.toggleAttribute('data-scrolling', true);
    if (this.#fadeTimer != null) {
      clearTimeout(this.#fadeTimer);
    }
    this.#fadeTimer = globalThis.setTimeout(() => {
      this.#indicator.toggleAttribute('data-scrolling', false);
    }, FADE_DELAY_IN_MILLISECONDS);
  }
}

for (const indicator of document.querySelectorAll<HTMLElement>(
  '[data-part="page-scroll-indicator"]',
)) {
  const scroller = indicator.parentElement;
  const footer = scroller?.querySelector<HTMLElement>('[data-part="footer"]');
  if (scroller == null || footer == null) {
    continue;
  }
  new ScrollIndicator(indicator, scroller, footer).follow();
}
