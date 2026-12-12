import { requiredElement } from '#scripts/elements.ts';

const EXIT_OFFER_DELAY_IN_MILLISECONDS = 5000;
const exitOfferStorageKey = 'natal-colorido:exit-offer';
const exitOfferStorageValue = 'seen';
const finishingLinkSelector =
  '[data-part="buy-button"], [data-part="exit-offer-book"], [data-part="free-page"]';
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const exitOffer = requiredElement<HTMLDialogElement>('[data-part="exit-offer"]');
const exitOfferClose = requiredElement<HTMLButtonElement>('[data-part="exit-offer-close"]');
const pageOpenedAt = performance.now();
let isExitOfferFinished = hasSeenExitOffer();

function closeExitOffer(): void {
  if (exitOffer.open) {
    exitOffer.close();
  }
}

function finishExitOffer(): void {
  isExitOfferFinished = true;
  saveExitOfferSeen();
}

function hasSeenExitOffer(): boolean {
  try {
    return localStorage.getItem(exitOfferStorageKey) === exitOfferStorageValue;
  } catch {
    return false;
  }
}

function saveExitOfferSeen(): boolean {
  try {
    localStorage.setItem(exitOfferStorageKey, exitOfferStorageValue);
    return true;
  } catch {
    return false;
  }
}

function showExitOffer(event: MouseEvent): void {
  const isLeavingThroughTop = event.relatedTarget == null && event.clientY <= 0;
  const hasStayedLongEnough = performance.now() - pageOpenedAt >= EXIT_OFFER_DELAY_IN_MILLISECONDS;
  if (
    isExitOfferFinished ||
    !isLeavingThroughTop ||
    !hasStayedLongEnough ||
    !mousePointerQuery.matches
  ) {
    return;
  }
  finishExitOffer();
  exitOffer.showModal();
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || event.target.closest(finishingLinkSelector) == null) {
    return;
  }
  finishExitOffer();
  closeExitOffer();
});
document.addEventListener('mouseout', showExitOffer);
exitOffer.addEventListener('click', (event) => {
  if (event.target === exitOffer) {
    closeExitOffer();
  }
});
exitOfferClose.addEventListener('click', closeExitOffer);
