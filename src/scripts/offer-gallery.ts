import { requiredElement, restartState } from "#scripts/elements.ts";

const offerSlides = [...document.querySelectorAll<HTMLElement>('[data-part="offer-slide"]')];
const offerThumbs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="offer-thumb"]')];
const offerLabel = requiredElement<HTMLElement>('[data-part="offer-label"]');

function showOfferSlide(index: number): void {
  for (const [position, slide] of offerSlides.entries()) {
    slide.hidden = position !== index;
  }
  for (const [position, thumb] of offerThumbs.entries()) {
    const isActive = position === index;
    thumb.setAttribute("aria-pressed", String(isActive));
    thumb.toggleAttribute("data-active", isActive);
  }
  const current = offerSlides[index];
  if (current == null) {
    return;
  }
  offerLabel.textContent = current.dataset["label"] ?? "";
  restartState(current, "data-entering");
}

for (const [position, thumb] of offerThumbs.entries()) {
  thumb.addEventListener("click", () => {
    showOfferSlide(position);
  });
}
