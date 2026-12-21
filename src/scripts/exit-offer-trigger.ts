import { hasSeenExitOffer, saveExitOfferSeen } from '#scripts/exit-offer-storage';
import { finishes } from '#scripts/promise-outcome';
import { onShortcut } from '#scripts/shortcuts';
import { Shortcut } from '#source/typed-shortcut';

const EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS = 4000;
const FINISHING_LINK_SELECTOR = '[data-part="buy-button"]';
const mousePointerQuery = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
const storage = { hasSeen: hasSeenExitOffer, saveSeen: saveExitOfferSeen };

async function loadExitOffer(): Promise<() => void> {
  const { showExitOffer, startExitOffer } = await import('#scripts/exit-offer');
  startExitOffer(storage);
  return showExitOffer;
}

async function previewExitOffer(): Promise<void> {
  const [loading] = await Promise.allSettled([loadExitOffer()]);
  if (loading?.status === 'fulfilled') {
    loading.value();
  }
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  if (event.target.closest(FINISHING_LINK_SELECTOR) != null) {
    saveExitOfferSeen();
  }
  if (event.target.closest('[data-part="exit-offer-preview"]') != null) {
    void previewExitOffer();
  }
});
if (mousePointerQuery.matches && !hasSeenExitOffer()) {
  globalThis.setTimeout(() => {
    void finishes(loadExitOffer());
  }, EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS);
}
onShortcut(Shortcut.EXIT_OFFER, () => {
  void previewExitOffer();
});
