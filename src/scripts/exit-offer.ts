const EXIT_OFFER_DELAY_IN_MILLISECONDS = 5000;
const TOP_EDGE_IN_PIXELS = 10;
let exitOffer: HTMLDialogElement | null = null;

export function showExitOffer(): void {
  if (exitOffer == null || exitOffer.open) {
    return;
  }
  exitOffer.showModal();
  exitOffer.focus();
}

export function startExitOffer(storage: ExitOfferStorage): void {
  if (exitOffer != null) {
    return;
  }
  const dialog = document.querySelector<HTMLDialogElement>('[data-part="exit-offer"]');
  const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-part="exit-offer-close"]');
  if (dialog == null || closeButton == null) {
    return;
  }
  exitOffer = dialog;
  for (const image of dialog.querySelectorAll('img')) {
    image.loading = 'eager';
  }
  const closeExitOffer = (): void => {
    if (dialog.open) {
      dialog.close();
    }
  };
  document.addEventListener('mouseout', (event) => {
    const isLeavingThroughTop = event.relatedTarget == null && event.clientY <= TOP_EDGE_IN_PIXELS;
    const hasStayedLongEnough = performance.now() >= EXIT_OFFER_DELAY_IN_MILLISECONDS;
    if (storage.hasSeen() || !isLeavingThroughTop || !hasStayedLongEnough) {
      return;
    }
    storage.saveSeen();
    showExitOffer();
  });
  dialog.addEventListener('click', (event) => {
    const isLink = event.target instanceof Element && event.target.closest('a') != null;
    if (isLink || event.target === dialog) {
      closeExitOffer();
    }
  });
  closeButton.addEventListener('click', closeExitOffer);
  dialog.dataset.ready = '';
}

type ExitOfferStorage = { hasSeen: () => boolean; saveSeen: () => boolean };
