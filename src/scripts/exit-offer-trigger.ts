import { closestTo } from '#scripts/elements';
import { hasSeenExitOffer, saveExitOfferSeen } from '#scripts/exit-offer-storage';
import { onShortcut } from '#scripts/shortcuts';
import { Shortcut } from '#source/typed-shortcut';

const EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS = 4000;
const FINISHING_LINK_SELECTOR = '[data-part="buy-button"]';
const mousePointerQuery = matchMedia('(hover: hover) and (pointer: fine)');
const storage = { hasSeen: hasSeenExitOffer, saveSeen: saveExitOfferSeen };

async function loadExitOffer(): Promise<() => void> {
  const { showExitOffer, startExitOffer } = await import('#scripts/exit-offer');
  startExitOffer(storage);
  return showExitOffer;
}

async function previewExitOffer(): Promise<void> {
  const showExitOffer = await loadExitOffer();
  showExitOffer();
}

document.addEventListener('click', (event) => {
  if (closestTo(event, FINISHING_LINK_SELECTOR) != null) {
    saveExitOfferSeen();
  }
  if (closestTo(event, '[data-part="exit-offer-preview"]') != null) {
    previewExitOffer().catch(reportError);
  }
});
if (mousePointerQuery.matches && !hasSeenExitOffer()) {
  setTimeout(() => {
    loadExitOffer().catch(reportError);
  }, EXIT_OFFER_LOAD_DELAY_IN_MILLISECONDS);
}
onShortcut(Shortcut.EXIT_OFFER, () => {
  previewExitOffer().catch(reportError);
});
