import { requiredElement } from "#scripts/elements.ts";

const offerSlides = [...document.querySelectorAll<HTMLElement>('[data-part="offer-slide"]')];
const offerThumbs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="offer-thumb"]')];
const offerLabel = requiredElement<HTMLElement>('[data-part="offer-label"]');
const offerStage = requiredElement<HTMLElement>('[data-part="offer-stage"]');
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
let currentIndex = 0;

async function prepareSlide(slide: HTMLElement): Promise<void> {
  const image = slide.querySelector("img");
  if (image == null) {
    return;
  }
  image.loading = "eager";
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
    thumb.setAttribute("aria-pressed", String(isActive));
    thumb.toggleAttribute("data-active", isActive);
  }
  offerLabel.textContent = slide.dataset.label ?? "";
  await prepareSlide(slide);
  if (currentIndex !== index) {
    return;
  }
  for (const other of offerSlides) {
    other.toggleAttribute("data-entering", other === slide);
  }
  slide.hidden = false;
  await Promise.allSettled(slide.getAnimations().map((animation) => animation.finished));
  if (currentIndex !== index) {
    return;
  }
  for (const [position, other] of offerSlides.entries()) {
    other.hidden = position !== index;
    other.toggleAttribute("data-entering", false);
  }
}

const stageObserver = new IntersectionObserver(
  (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }
    stageObserver.unobserve(offerStage);
    for (const offerSlide of offerSlides) {
      prepareSlide(offerSlide).catch(() => null);
    }
  },
  { root: scroller, rootMargin: "0px 0px 50% 0px" },
);

stageObserver.observe(offerStage);
for (const [position, thumb] of offerThumbs.entries()) {
  thumb.addEventListener("click", () => {
    showOfferSlide(position).catch(() => null);
  });
}
