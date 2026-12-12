import { hasSeenExitOffer, saveExitOfferSeen } from '#scripts/exit-offer-storage.ts';

const EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS = 4000;
const finishingLinkSelector = '[data-part="buy-button"], [data-part="exit-offer-book"]';
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');

document.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest(finishingLinkSelector) != null) {
    saveExitOfferSeen();
  }
});
if (mousePointerQuery.matches && !hasSeenExitOffer()) {
  globalThis.setTimeout(() => {
    import('#scripts/exit-offer.ts')
      .then(({ startExitOffer }) => {
        startExitOffer({ hasSeen: hasSeenExitOffer, saveSeen: saveExitOfferSeen });
      })
      .catch(() => null);
  }, EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS);
}
