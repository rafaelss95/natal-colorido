import { requiredElement } from '#scripts/elements';
import { finishes } from '#scripts/promise-outcome';

const offerSlides = [...document.querySelectorAll<HTMLElement>('[data-part="offer-slide"]')];
const offerThumbs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="offer-thumb"]')];
const offerLabel = requiredElement('[data-part="offer-label"]', HTMLElement);
const offerStage = requiredElement('[data-part="offer-stage"]', HTMLElement);
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);
let currentIndex = 0;

async function prepareSlide(slide: HTMLElement): Promise<void> {
  const image = slide.querySelector('img');
  if (image == null) {
    return;
  }
  image.loading = 'eager';
  await image.decode().catch(() => null);
}

async function showOfferSlide(index: number): Promise<void> {
  const slide = offerSlides[index];
  if (slide == null || index === currentIndex) {
    return;
  }
  currentIndex = index;
  for (const [position, thumb] of offerThumbs.entries()) {
    const isActive = position === index;
    thumb.setAttribute('aria-pressed', String(isActive));
    thumb.toggleAttribute('data-active', isActive);
  }
  offerLabel.textContent = slide.dataset.label ?? '';
  await prepareSlide(slide);
  if (currentIndex !== index) {
    return;
  }
  for (const other of offerSlides) {
    other.toggleAttribute('data-entering', other === slide);
  }
  slide.hidden = false;
  await Promise.allSettled(slide.getAnimations().map((animation) => animation.finished));
  if (currentIndex !== index) {
    return;
  }
  for (const [position, other] of offerSlides.entries()) {
    other.hidden = position !== index;
    other.toggleAttribute('data-entering', false);
  }
}

const stageObserver = new IntersectionObserver(
  (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }
    stageObserver.unobserve(offerStage);
    for (const offerSlide of offerSlides) {
      void finishes(prepareSlide(offerSlide));
    }
  },
  { root: scroller, rootMargin: '0px 0px 50% 0px' },
);

stageObserver.observe(offerStage);
for (const [position, thumb] of offerThumbs.entries()) {
  thumb.addEventListener('click', () => {
    void finishes(showOfferSlide(position));
  });
}
