const EXIT_OFFER_DELAY_IN_MILLISECONDS = 5000;

export function startExitOffer(storage: ExitOfferStorage): void {
  const exitOffer = document.querySelector<HTMLDialogElement>('[data-part="exit-offer"]');
  const exitOfferClose = exitOffer?.querySelector<HTMLButtonElement>(
    '[data-part="exit-offer-close"]',
  );
  if (exitOffer == null || exitOfferClose == null) {
    return;
  }
  const closeExitOffer = (): void => {
    if (exitOffer.open) {
      exitOffer.close();
    }
  };
  document.addEventListener('mouseout', (event) => {
    const isLeavingThroughTop = event.relatedTarget == null && event.clientY <= 0;
    const hasStayedLongEnough = performance.now() >= EXIT_OFFER_DELAY_IN_MILLISECONDS;
    if (storage.hasSeen() || !isLeavingThroughTop || !hasStayedLongEnough) {
      return;
    }
    storage.saveSeen();
    exitOffer.showModal();
    exitOffer.focus();
  });
  exitOffer.addEventListener('click', (event) => {
    const isLink = event.target instanceof Element && event.target.closest('a') != null;
    if (isLink || event.target === exitOffer) {
      closeExitOffer();
    }
  });
  exitOfferClose.addEventListener('click', closeExitOffer);
  exitOffer.dataset.ready = '';
}

type ExitOfferStorage = { hasSeen: () => boolean; saveSeen: () => boolean };
