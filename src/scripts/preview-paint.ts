import { requiredElement } from '#scripts/elements';

const PAINTED_TIME_IN_MILLISECONDS = 2600;
const PAINT_STAGGER_IN_MILLISECONDS = 180;
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);
const previewGallery = requiredElement('[data-part="preview-gallery"]', HTMLElement);
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const touchQuery = globalThis.matchMedia(
  '(hover: none) and (prefers-reduced-motion: no-preference)',
);
const paintObserver = new IntersectionObserver(
  (entries) => {
    const cards = entries.flatMap((entry) =>
      entry.isIntersecting && entry.target instanceof HTMLElement ? [entry.target] : [],
    );
    for (const [order, card] of cards.entries()) {
      paintObserver.unobserve(card);
      paintOnce(card, order);
    }
  },
  { root: scroller, threshold: 0.6 },
);

function colorImage(card: HTMLElement): HTMLImageElement | null {
  const layer = card.querySelector<HTMLElement>('[data-part="drawing-color"]');
  const image = layer?.querySelector('img');
  if (layer == null || image == null) {
    return null;
  }
  layer.hidden = false;
  image.loading = 'eager';
  return image;
}

function afterNextFrame(callback: () => void): void {
  globalThis.requestAnimationFrame(() => {
    globalThis.requestAnimationFrame(callback);
  });
}

function paintCard(card: HTMLElement, order: number): void {
  globalThis.setTimeout(() => {
    afterNextFrame(() => {
      if (previewGallery.dataset.mode !== 'line') {
        return;
      }
      card.toggleAttribute('data-painted', true);
      globalThis.setTimeout(() => {
        card.toggleAttribute('data-painted', false);
      }, PAINTED_TIME_IN_MILLISECONDS);
    });
  }, order * PAINT_STAGGER_IN_MILLISECONDS);
}

function paintOnce(card: HTMLElement, order: number): void {
  const image = colorImage(card);
  if (image == null) {
    return;
  }
  if (image.complete) {
    paintCard(card, order);
    return;
  }
  image.addEventListener(
    'load',
    () => {
      paintCard(card, order);
    },
    { once: true },
  );
}

for (const card of previewGallery.querySelectorAll<HTMLElement>('[data-part="sample-card"]')) {
  if (touchQuery.matches) {
    paintObserver.observe(card);
  }
  card.addEventListener('pointerenter', () => {
    if (!mousePointerQuery.matches) {
      return;
    }
    colorImage(card);
    afterNextFrame(() => {
      card.toggleAttribute('data-peeking', card.matches(':hover'));
    });
  });
  const stopPeeking = (): void => {
    card.toggleAttribute('data-peeking', false);
  };
  card.addEventListener('pointerleave', stopPeeking);
  card.querySelector('[data-part="page-zoom"]')?.addEventListener('click', stopPeeking);
}
