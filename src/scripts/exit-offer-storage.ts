const EXIT_OFFER_STORAGE_KEY = 'natal-colorido:exit-offer-drawings';
const EXIT_OFFER_STORAGE_VALUE = 'seen';

export function hasSeenExitOffer(): boolean {
  try {
    return localStorage.getItem(EXIT_OFFER_STORAGE_KEY) === EXIT_OFFER_STORAGE_VALUE;
  } catch {
    return false;
  }
}

export function saveExitOfferSeen(): boolean {
  try {
    localStorage.setItem(EXIT_OFFER_STORAGE_KEY, EXIT_OFFER_STORAGE_VALUE);
    return true;
  } catch {
    return false;
  }
}
