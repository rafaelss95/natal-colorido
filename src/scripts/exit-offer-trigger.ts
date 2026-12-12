import { hasSeenExitOffer, saveExitOfferSeen } from '#scripts/exit-offer-storage.ts';

const EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS = 4000;
const previewParameter = { name: 'mostrar', value: 'oferta-de-saida' } as const;
const finishingLinkSelector = '[data-part="buy-button"], [data-part="exit-offer-book"]';
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const storage = { hasSeen: hasSeenExitOffer, saveSeen: saveExitOfferSeen };

async function loadExitOffer(): Promise<() => void> {
  const { showExitOffer, startExitOffer } = await import('#scripts/exit-offer.ts');
  startExitOffer(storage);
  return showExitOffer;
}

function previewExitOffer(): void {
  loadExitOffer()
    .then((showExitOffer) => {
      showExitOffer();
    })
    .catch(() => null);
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  if (event.target.closest(finishingLinkSelector) != null) {
    saveExitOfferSeen();
  }
  if (event.target.closest('[data-part="exit-offer-preview"]') != null) {
    previewExitOffer();
  }
});
if (mousePointerQuery.matches && !hasSeenExitOffer()) {
  globalThis.setTimeout(() => {
    loadExitOffer().catch(() => null);
  }, EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS);
}
if (
  new URLSearchParams(globalThis.location.search).get(previewParameter.name) ===
  previewParameter.value
) {
  previewExitOffer();
}
